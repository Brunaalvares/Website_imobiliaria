/**
 * Google Tag — uma única instância no <head> de todas as páginas.
 * ID: GTM-TR9G33TJ
 */
export function GoogleTag() {
  return (
    <>
      <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TR9G33TJ" />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());",
        }}
      />
    </>
  );
}
