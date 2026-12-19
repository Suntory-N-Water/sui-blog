import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { SITE_TAGLINE, SITE_TITLE } from './site';

type VNode = {
  type: string;
  props: {
    style?: Record<string, unknown>;
    src?: string;
    alt?: string;
    width?: number;
    height?: number;
    children?: string | VNode | VNode[];
  };
};

const FONT_FAMILY = 'Noto Sans JP';
const WIDTH = 1200;
const HEIGHT = 630;
const FRAME_PADDING = 28;
const CARD_WIDTH = WIDTH - FRAME_PADDING * 2;
const CARD_HEIGHT = HEIGHT - FRAME_PADDING * 2;
const COLOR_HEADING = '#0d1826';
const COLOR_TEXT_SECONDARY = '#44536b';
const COLOR_MUTED = '#6a7584';
const COLOR_BORDER = '#dbe3ec';
const COLOR_BRAND = '#003b89';
const COLOR_TAG_BG = '#e6f5ff';

let fontData: Buffer | undefined;
let logoDataUrl: string | undefined;

function loadFont(): Buffer {
  fontData ??= readFileSync(join(process.cwd(), 'public', 'fonts', 'NotoSansJP-SemiBold.ttf'));
  return fontData;
}

function loadLogo(): string {
  if (!logoDataUrl) {
    const file = readFileSync(join(process.cwd(), 'public', 'apple-touch-icon.jpg'));
    logoDataUrl = `data:image/jpeg;base64,${file.toString('base64')}`;
  }
  return logoDataUrl;
}

function frame(cardChildren: VNode[]): VNode {
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: WIDTH,
        height: HEIGHT,
        fontFamily: FONT_FAMILY,
        background: 'linear-gradient(135deg, #003b89 0%, #197ab5 52%, #5fd3cc 100%)',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              width: CARD_WIDTH,
              height: CARD_HEIGHT,
              backgroundColor: '#ffffff',
              borderRadius: 20,
              overflow: 'hidden',
            },
            children: cardChildren,
          },
        },
      ],
    },
  };
}

function postCard(options: {
  title: string;
  tags: string[];
  iconDataUrl: string | undefined;
  logo: string;
  siteHost: string;
}): VNode {
  const innerChildren: VNode[] = [];

  if (options.iconDataUrl) {
    innerChildren.push({
      type: 'img',
      props: {
        src: options.iconDataUrl,
        alt: '',
        width: 220,
        height: 220,
        style: {
          position: 'absolute',
          right: 44,
          bottom: 100,
          opacity: 0.12,
        },
      },
    });
  }

  const headChildren: VNode[] = [];

  if (options.tags.length > 0) {
    headChildren.push({
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 10,
          marginBottom: 24,
        },
        children: options.tags.slice(0, 4).map((tag) => ({
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              fontSize: 22,
              fontWeight: 400,
              color: COLOR_BRAND,
              backgroundColor: COLOR_TAG_BG,
              padding: '6px 20px',
              borderRadius: 9999,
            },
            children: tag,
          },
        })),
      },
    });
  }

  headChildren.push({
    type: 'div',
    props: {
      style: {
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: 3,
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        fontSize: options.title.length > 42 ? 48 : 54,
        fontWeight: 600,
        color: COLOR_HEADING,
        lineHeight: 1.38,
        letterSpacing: '-0.02em',
      },
      children: options.title,
    },
  });

  innerChildren.push({
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flex: 1,
        padding: '52px 58px 40px 58px',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
            },
            children: headChildren,
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 22,
              borderTop: `1px solid ${COLOR_BORDER}`,
              flexShrink: 0,
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                  },
                  children: [
                    {
                      type: 'img',
                      props: {
                        src: options.logo,
                        alt: '',
                        width: 44,
                        height: 44,
                        style: {
                          borderRadius: 9999,
                          marginRight: 16,
                        },
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontSize: 30,
                          fontWeight: 600,
                          color: COLOR_HEADING,
                          letterSpacing: '-0.015em',
                        },
                        children: SITE_TITLE,
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: 22,
                    fontWeight: 400,
                    color: COLOR_MUTED,
                  },
                  children: options.siteHost,
                },
              },
            ],
          },
        },
      ],
    },
  });

  return frame(innerChildren);
}

function siteCard(options: {
  title: string;
  tagline: string;
  logo: string;
  siteHost: string;
}): VNode {
  return frame([
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          padding: '56px 68px 40px 68px',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                flex: 1,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                    },
                    children: [
                      {
                        type: 'img',
                        props: {
                          src: options.logo,
                          alt: '',
                          width: 84,
                          height: 84,
                          style: {
                            borderRadius: 9999,
                            marginRight: 24,
                          },
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: 72,
                            fontWeight: 600,
                            color: COLOR_HEADING,
                            letterSpacing: '-0.03em',
                          },
                          children: options.title,
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      marginTop: 28,
                      fontSize: 28,
                      fontWeight: 400,
                      lineHeight: 1.65,
                      color: COLOR_TEXT_SECONDARY,
                    },
                    children: options.tagline,
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingTop: 22,
                borderTop: `1px solid ${COLOR_BORDER}`,
                flexShrink: 0,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: 24,
                      fontWeight: 400,
                      color: COLOR_MUTED,
                    },
                    children: options.siteHost,
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ]);
}

async function renderPng(node: VNode): Promise<Uint8Array> {
  const data = loadFont();
  const svg = await satori(node as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: FONT_FAMILY, data, weight: 400, style: 'normal' },
      { name: FONT_FAMILY, data, weight: 600, style: 'normal' },
    ],
  });
  return new Uint8Array(
    new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng(),
  );
}

export async function renderOgpImage(options: {
  title: string;
  tags: string[];
  iconDataUrl: string | undefined;
  siteHost: string;
}): Promise<Uint8Array> {
  return renderPng(postCard({ ...options, logo: loadLogo() }));
}

export async function renderSiteOgpImage(options: {
  siteHost: string;
  title?: string;
  tagline?: string;
}): Promise<Uint8Array> {
  return renderPng(
    siteCard({
      title: options.title ?? SITE_TITLE,
      tagline: options.tagline ?? SITE_TAGLINE,
      logo: loadLogo(),
      siteHost: options.siteHost,
    }),
  );
}
