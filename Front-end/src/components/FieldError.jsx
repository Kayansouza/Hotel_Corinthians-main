export default function FieldError({ id, children }) {
  if (!children) return null
  return <span className="field-error" id={id}>{children}</span>
}
