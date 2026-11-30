import fs from 'node:fs';
import path from 'node:path';
import type { Media } from '@/lib/content';
import { t, type Lang } from '@/lib/i18n';

/**
 * MediaBlock：统一的媒体块。
 * svg   -> 读取 content/assets 下的文件并内联（便于 CSS 变量主题化）
 * video -> 外链嵌入（YouTube/B 站），只登记链接与许可
 * audio -> TTS 生成的短音频
 * lab   -> 交互实验室入口
 * model -> GLB 3D 模型
 */
export function MediaBlock({ media, lang }: { media: Media; lang: Lang }) {
  const abs = path.join(process.cwd(), 'content', media.src);
  const exists = fs.existsSync(abs);

  if (media.type === 'svg') {
    if (!exists) {
      return (
        <div className="my-3 px-4 py-3 border border-dashed rounded-[10px] text-sm text-[var(--c-muted)]">
          SVG 缺失：{media.src}
        </div>
      );
    }
    const raw = fs.readFileSync(abs, 'utf8');
    return (
      <figure className="my-3">
        <div className="line2" dangerouslySetInnerHTML={{ __html: raw }} />
        {media.caption && (
          <figcaption className="text-sm text-[var(--c-muted)] mt-1">
            {t(lang, 'caption')}：{media.caption}
            {media.license ? ` · ${media.license}` : ''}
          </figcaption>
        )}
      </figure>
    );
  }

  if (media.type === 'video' && /^https?:\/\//.test(media.src)) {
    const embed = embedUrl(media.src);
    return (
      <figure className="my-3">
        {embed ? (
          <div className="aspect-video border rounded-[10px] overflow-hidden">
            <iframe src={embed} title={media.caption ?? 'video'} loading="lazy" style={{ width: '100%', height: '100%', border: 0 }} />
          </div>
        ) : (
          <a href={media.src} className="block px-4 py-3 border rounded-[10px] break-all">
            外部视频：{media.src}
          </a>
        )}
        <figcaption className="text-sm text-[var(--c-muted)] mt-1">
          {media.caption} · {media.source ?? '外部'} · {media.license ?? '链接引用'}
        </figcaption>
      </figure>
    );
  }

  if (media.type === 'audio' && exists) {
    return (
      <figure className="my-3 px-4 py-3 border rounded-[10px]">
        <audio controls src={`/assets/${media.src.replace(/^assets\//, '')}`} style={{ width: '100%' }} />
        <figcaption className="text-sm text-[var(--c-muted)] mt-1">{media.caption}</figcaption>
      </figure>
    );
  }

  if (media.type === 'lab') {
    return (
      <a className="block my-3 px-4 py-3 border rounded-[10px]" href={`/${lang}/labs/${media.src}`}>
        <strong>交互实验室</strong> · {media.caption}
      </a>
    );
  }

  return (
    <div className="my-3 px-4 py-3 border rounded-[10px] text-sm">
      媒体（{media.type}）：{media.src}
    </div>
  );
}

function embedUrl(url: string): string | null {
  const yt = url.match(/youtube\.com\/watch\?v=([\w-]+)/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const bv = url.match(/bilibili\.com\/video\/(BV[\w]+)/);
  if (bv) return `https://player.bilibili.com/player.html?bvid=${bv[1]}&highquality=1`;
  return null;
}
