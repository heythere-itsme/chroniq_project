const Tags = ({ name, color, tcolor='#FFFFFF', dotcolor="#FFFFFF" }: { name: string; color: string; tcolor?: string; dotcolor?: string }) => {
  return (
    <span
      style={{ backgroundColor: color, color: tcolor }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 whitespace-nowrap shrink-0 leading-normal"
    >
      <span
        className="rounded-full size-2 shrink-0"
        style={{ backgroundColor: dotcolor }}
        aria-hidden="true"
      />
      <span className="text-xs font-medium leading-normal">{name}</span>
    </span>
  )
}
export default Tags