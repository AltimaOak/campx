export default function DemoButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="primary-button" onClick={onClick}>Try a demo route</button>
}
