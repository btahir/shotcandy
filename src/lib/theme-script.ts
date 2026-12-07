/**
 * Inline <head> script, run before first paint: apply a saved theme, and mark a Mac
 * with data-mac so `.mac-only` links (Reelbird is a macOS app) show only there.
 * An iPad reports a Mac platform too; its touch points rule it out.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("shotcandy:theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}try{var n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"";if(/mac/i.test(p)&&!(n.maxTouchPoints>1))document.documentElement.dataset.mac=""}catch(e){}`;
