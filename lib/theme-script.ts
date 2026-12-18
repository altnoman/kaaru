/**
 * Runs before first paint, in the root layout and in the pages that draw their own document
 * (app/global-not-found.tsx, app/global-error.tsx). It:
 * - applies a saved choice to <html>: light, dark, or none for the device's own setting;
 * - tints the browser's own bar to match (each tag's own media query when following the device), and Next puts fresh ones back on every client navigation, so a
 *   watch on <head> applies it again. A page without the tags (global-error) is left alone;
 * - follows a change made in another tab, or in the page around a preview iframe (storage event);
 * - marks <html> with data-scrolls while the page has a scrollbar, so globals.css keeps room for it
 *   when a modal holds the page still (any modal, a previewed component's own included).
 * It runs once per page (window.__kaaruTheme), however many copies reach it.
 * A plain string, since some pages render it through dangerouslySetInnerHTML.
 */
export const THEME_SCRIPT = `(function(){if(window.__kaaruTheme)return;window.__kaaruTheme=1;var d=document.documentElement;function bar(){var t=d.dataset.theme,m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){var c=t==="dark"||(t!=="light"&&/dark/.test(m[i].getAttribute("media")||""))?"#000000":"#ffffff";if(m[i].getAttribute("content")!==c)m[i].setAttribute("content",c)}}function apply(t){if(t==="light"||t==="dark")d.dataset.theme=t;else delete d.dataset.theme;bar()}try{apply(localStorage.getItem("kaaru-theme"))}catch(e){}try{new MutationObserver(bar).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:["content"]})}catch(e){}addEventListener("storage",function(e){if(e.key==="kaaru-theme")apply(e.newValue)});function mark(){d.toggleAttribute("data-scrolls",d.scrollHeight>d.clientHeight)}function watch(){mark();try{new ResizeObserver(mark).observe(document.body)}catch(e){}addEventListener("resize",mark)}if(document.body)watch();else document.addEventListener("DOMContentLoaded",watch)})()`
