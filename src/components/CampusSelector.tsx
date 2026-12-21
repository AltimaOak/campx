export default function CampusSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <select className="campus-select" aria-label="Select campus" value={value} onChange={event => onChange(event.target.value)}>
      <option value="vppcoe">VPPCOE&VA</option>
    </select>
  )
}
