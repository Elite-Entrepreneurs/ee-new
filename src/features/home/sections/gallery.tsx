import Image from 'next/image';
import { HeadlineText } from '@/components/ee/primitives';
import { RecapVideo } from '@/features/home/components/recap-video';
import type { GalleryContent } from '@/services/content';

/**
 * What it feels like: the recap video, then photos as printed frames (a cream mat, a caption
 * beneath), staggered along one filmstrip. On wide, tall screens the strip is held in place while
 * the scroll slides it sideways (PageMotion: `data-prints`); elsewhere it is a native swipeable row.
 */
export function Gallery({ content }: { content: GalleryContent }) {
  return (
    <section id="gallery" className="section hm-prints" aria-labelledby="gal-title" tabIndex={-1}>
      <div className="hm-prints__stage" data-prints>
        <div className="hm-prints__pin">
          <div className="wrap hm-prints__head">
            <h2 id="gal-title" className="hm-prints__title" data-reveal="lines">
              <HeadlineText headline={content.title} />
            </h2>
            <p className="hm-prints__intro" data-reveal="fade">
              {content.intro}
            </p>
          </div>

          <div className="hm-prints__viewport">
            <ul className="hm-prints__strip">
              <li className="hm-print hm-print--video">
                <figure>
                  <div className="hm-print__mat">
                    <div className="hm-print__frame">
                      <RecapVideo video={content.video} />
                    </div>
                  </div>
                  <figcaption>{content.videoCaption}</figcaption>
                </figure>
              </li>
              {content.prints.map(({ image, caption }, index) => (
                <li key={image.src} className={`hm-print hm-print--${(index % 4) + 1}`}>
                  <figure>
                    <div className="hm-print__mat">
                      <div className="hm-print__frame">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          sizes="(min-width: 992px) 30vw, 70vw"
                          style={image.focus ? { objectPosition: image.focus } : undefined}
                        />
                      </div>
                    </div>
                    <figcaption>{caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <div className="wrap hm-prints__progress" aria-hidden="true">
            <span className="hm-prints__bar" />
          </div>
        </div>
      </div>
    </section>
  );
}
