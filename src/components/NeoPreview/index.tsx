import React from 'react';
import Admonition from '@theme/Admonition';
import styles from './styles.module.css';

/**
 * A Webapps Neo screenshot shown beside legacy web application documentation.
 *
 * The disclaimer lives here rather than in each page, so every preview says
 * the same thing and the whole feature is one grep to remove when Operaton 3.0
 * drops the legacy applications.
 */

type Source = string | { default: string };

export interface NeoPreviewProps {
  /** The image, usually `require('../../assets/.../neo/....png')`. */
  src: Source;
  /** What the picture shows, for readers who cannot see it. */
  alt: string;
  /** Overrides the admonition heading. */
  title?: string;
}

const url = (src: Source): string => (typeof src === 'string' ? src : src.default);

export default function NeoPreview({src, alt, title = 'A look ahead: Webapps Neo'}: NeoPreviewProps): JSX.Element {
  return (
    <Admonition type="info" title={title}>
      <p>
        This is <strong>Webapps Neo</strong>, not the application described above. Webapps Neo
        replaces these applications in Operaton 3.0, expected October 2027. It is not what you see
        in Operaton 2.x.
      </p>
      <img className={styles.image} src={url(src)} alt={alt} loading="lazy" />
    </Admonition>
  );
}
