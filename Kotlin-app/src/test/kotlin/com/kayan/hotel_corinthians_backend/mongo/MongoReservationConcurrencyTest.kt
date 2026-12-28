package com.kayan.hotel_corinthians_backend.mongo

import com.mongodb.MongoCommandException
import com.mongodb.ReadConcern
import com.mongodb.TransactionOptions
import com.mongodb.WriteConcern
import com.mongodb.client.MongoClients
import com.mongodb.client.MongoCollection
import com.mongodb.client.MongoDatabase
import com.mongodb.client.model.Filters.*
import com.mongodb.client.model.Updates.*
import org.bson.Document
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable
import java.time.Instant
import java.util.Date
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

@EnabledIfEnvironmentVariable(named = "MONGO_INIT_REPLICA_SET", matches = "1")
class MongoReplicaSetBootstrapTest {
    @Test
    fun `initialize local test replica set`() {
        MongoClients.create("mongodb://localhost:27018/?directConnection=true").use { client ->
            val admin = client.getDatabase("admin")
            try {
                admin.runCommand(Document("replSetInitiate", Document("_id", "hotel-test")
                    .append("members", listOf(Document("_id", 0).append("host", "localhost:27018")))))
            } catch (error: MongoCommandException) {
                if (error.errorCode != 23) throw error
            }
            val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(45)
            while (System.nanoTime() < deadline) {
                if (admin.runCommand(Document("hello", 1)).getBoolean("isWritablePrimary", false)) return
                Thread.sleep(250)
            }
            fail<Unit>("O replica set local não elegeu um primário.")
        }
    }
}

@EnabledIfEnvironmentVariable(named = "MONGODB_TEST_URI", matches = ".+")
class MongoReservationConcurrencyTest {
    private val options = TransactionOptions.builder()
        .readConcern(ReadConcern.SNAPSHOT).writeConcern(WriteConcern.MAJORITY).build()
    private val start = Date.from(Instant.parse("2090-01-01T14:00:00Z"))
    private val end = Date.from(Instant.parse("2090-01-03T12:00:00Z"))

    // Protótipo independente da persistência JPA da aplicação.
    private fun book(database: MongoDatabase, room: String, from: Date = start, to: Date = end): Boolean {
        val rooms = database.getCollection("rooms")
        val bookings = database.getCollection("reservations")
        val client = clientFor(database)
        return client.startSession().use { session ->
            session.withTransaction<Boolean>({
                val guard = rooms.updateOne(session, eq("_id", room), inc("revision", 1L))
                check(guard.matchedCount == 1L) { "Quarto inexistente" }
                val overlap = and(eq("roomId", room), eq("active", true), lt("checkIn", to), gt("checkOut", from))
                if (bookings.find(session, overlap).first() != null) false
                else {
                    bookings.insertOne(session, Document("_id", UUID.randomUUID().toString())
                        .append("roomId", room).append("checkIn", from).append("checkOut", to).append("active", true))
                    true
                }
            }, options)
        }
    }

    private lateinit var testClient: com.mongodb.client.MongoClient
    private fun clientFor(@Suppress("UNUSED_PARAMETER") database: MongoDatabase) = testClient

    @Test
    fun `concurrent bookings serialize on the room document`() {
        val uri = System.getenv("MONGODB_TEST_URI")
        val connection = com.mongodb.ConnectionString(uri)
        require(connection.hosts.all { it.startsWith("localhost:") || it.startsWith("127.0.0.1:") }) {
            "Use apenas uma instância MongoDB local descartável."
        }
        MongoClients.create(uri).use { client ->
            testClient = client
            val database = client.getDatabase("hotel_test_" + UUID.randomUUID().toString().replace("-", ""))
            database.createCollection("rooms")
            database.createCollection("reservations")
            val rooms: MongoCollection<Document> = database.getCollection("rooms")
            rooms.insertOne(Document("_id", "101").append("revision", 0L))
            val pool = Executors.newFixedThreadPool(20)
            val ready = CountDownLatch(20)
            val go = CountDownLatch(1)
            try {
                val futures = (1..20).map {
                    pool.submit<Boolean> {
                        ready.countDown()
                        check(go.await(15, TimeUnit.SECONDS))
                        book(database, "101")
                    }
                }
                check(ready.await(15, TimeUnit.SECONDS))
                go.countDown()
                val accepted = futures.count { it.get(60, TimeUnit.SECONDS) }
                assertEquals(1, accepted)
                assertEquals(1L, database.getCollection("reservations").countDocuments(and(eq("roomId", "101"), eq("active", true))))
                val nextEnd = Date.from(Instant.parse("2090-01-05T12:00:00Z"))
                assertTrue(book(database, "101", end, nextEnd))
                val bookings = database.getCollection("reservations")
                val original = bookings.find(and(eq("roomId", "101"), eq("checkIn", start))).first()!!
                client.startSession().use { session ->
                    session.withTransaction<Unit>({
                        rooms.updateOne(session, eq("_id", "101"), inc("revision", 1L))
                        bookings.updateOne(session, eq("_id", original.getString("_id")), set("active", false))
                        Unit
                    }, options)
                }
                assertTrue(book(database, "101"))
            } finally {
                go.countDown()
                pool.shutdownNow()
            }
        }
    }
}
