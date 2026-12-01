import { listSkills } from "@/lib/text-content"

export function SkillBoard({ dense = false }: { dense?: boolean }) {
  const groups = listSkills()
  if (groups.length === 0) return null

  return (
    <div className={dense ? "mt-6 space-y-6" : "mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
      {groups.map((group, index) => (
        <section
          key={group.title}
          className={`reveal rounded-2xl border border-line bg-card p-5 ${!dense && index === 0 ? "md:col-span-2 xl:col-span-3" : ""}`}
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <h3 className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">{group.title}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li key={item} className="rounded-full border border-line px-3 py-1 text-sm">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
