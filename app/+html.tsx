import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Web shell — allow vertical scroll on mobile (expo-reset sets overflow:hidden on body,
 * which breaks auth forms when the virtual keyboard opens).
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="bg">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <meta
          name="description"
          content="CallPi — AI рецепционист за салони и бизнеси. Записва клиенти 24/7. Активиране за 2 минути. От €39/мес."
        />
        <meta property="og:title" content="CallPi · AI Receptionist" />
        <meta property="og:description" content="Спри пропуснатите обаждания. AI рецепционист на български — 24/7." />
        <title>CallPi · AI рецепционист за салони</title>
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body, #root {
                min-height: 100%;
                min-height: 100dvh;
              }
              body {
                overflow-x: hidden !important;
                overflow-y: auto !important;
                -webkit-overflow-scrolling: touch;
              }
              #root {
                display: flex;
                flex-direction: column;
                min-height: 100dvh;
                overflow: visible !important;
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
