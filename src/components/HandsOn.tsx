import { t, type Lang } from '@/lib/i18n';

type HandsOnData = { materials: string[]; steps: string[]; expected: string };

export function HandsOn({ data, lang }: { data: HandsOnData | null; lang: Lang }) {
  if (!data) return null;
  return (
    <div className="border rounded-[10px] px-4 py-3 my-3">
      <p className="font-medium mb-1">{t(lang, 'materials')}</p>
      <ul>
        {data.materials.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <p className="font-medium mt-3 mb-1">{t(lang, 'steps')}</p>
      <ol>
        {data.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <p className="mt-3">
        <span className="font-medium">{t(lang, 'expected')}</span>：{data.expected}
      </p>
    </div>
  );
}
