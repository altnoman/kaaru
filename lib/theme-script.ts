/**
 * Runs before first paint, in the root layout and in the pages that draw their own document
 * (app/global-not-found.tsx, app/global-error.tsx). It:
 * - applies a saved light/dark choice to <html>;
 * - tints the browser's own bar to match. The theme-color tags otherwise follow the system
 *   setting, not Kaaru's toggle, and Next puts fresh ones back on every client navigation, so a
 *   watch on <head> applies it again. A page without the tags (global-error) is left alone;
 * - follows a change made in another tab, or in the page around a preview iframe (storage event);
 * - marks <html> with data-scrolls while the page has a scrollbar, so globals.css keeps room for it
 *   when a modal holds the page still (any modal, a previewed component's own included).
 * A plain string, since some pages render it through dangerouslySetInnerHTML.
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement;function bar(){var t=d.dataset.theme;if(t!=="light"&&t!=="dark")return;var c=t==="dark"?"#000000":"#ffffff",m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)if(m[i].getAttribute("content")!==c)m[i].setAttribute("content",c)}function apply(t){if(t!=="light"&&t!=="dark")return;d.dataset.theme=t;bar()}try{apply(localStorage.getItem("kaaru-theme"))}catch(e){}try{new MutationObserver(bar).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:["content"]})}catch(e){}addEventListener("storage",function(e){if(e.key==="kaaru-theme")apply(e.newValue)});function mark(){d.toggleAttribute("data-scrolls",d.scrollHeight>d.clientHeight)}function watch(){mark();try{new ResizeObserver(mark).observe(document.body)}catch(e){}addEventListener("resize",mark)}if(document.body)watch();else document.addEventListener("DOMContentLoaded",watch)})()`
