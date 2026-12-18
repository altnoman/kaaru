/**
 * The interface pieces people paste, named the way people name them: far more than Kaaru's own
 * parts. Image search first names what an image shows from this list, then says what Kaaru has
 * for it.
 *
 *   id     the name's key
 *   name   singular, lower case, as it reads in a sentence ("This looks like a search bar")
 *   mass   true for a name that takes no "a" ("This looks like pagination")
 *   also   other words for it, matched against what the description model says
 *   looks  what it looks like, in plain words, for the image model to match
 *   cues   text patterns that give it away when read in the image (case-insensitive regexes); one
 *          starting with ~ is only a hint, too common to name the piece on its own
 *   is     the Kaaru part it is, when Kaaru has it
 *   in     Kaaru parts that contain one, for when Kaaru doesn't have it on its own
 *
 * Shared by the browser (lib/visual-search.ts) and the build and eval scripts.
 */
export const WORLD = [
  // Kaaru's own parts, under the names people use.
  { id: "sidebar", name: "sidebar", also: ["side navigation", "side nav", "left navigation", "nav rail", "navigation menu"], is: "sidebar" },
  { id: "top-bar", name: "top bar", also: ["navbar", "nav bar", "app bar", "header bar", "top navigation", "navigation bar"], is: "top-bar" },
  { id: "header", name: "page header", also: ["page title", "title bar", "heading with actions"], is: "header" },
  { id: "card", name: "card", also: ["tile", "panel", "widget", "cards"], is: "card" },
  { id: "drawer", name: "drawer", also: ["side panel", "side sheet", "slide-over", "bottom sheet"], is: "drawer" },
  { id: "top-up", name: "top-up panel", also: ["add funds", "recharge", "add money"], cues: ["add funds", "top.?up", "auto.?reload", "recharge"], is: "top-up" },
  { id: "mobile-header", name: "mobile header", also: ["large title", "phone header"], is: "mobile-header" },
  { id: "tab-bar", name: "tab bar", also: ["bottom navigation", "bottom nav", "bottom tab bar", "bottom bar"], is: "tab-bar" },
  { id: "workspace-switcher", name: "workspace switcher", also: ["account switcher", "team switcher", "org switcher", "app switcher"], cues: ["~workspaces?", "switch (team|workspace|account)"], is: "workspace-switcher" },
  { id: "tabs", name: "tabs", also: ["tab", "tab group", "tab strip"], is: "tabs" },
  { id: "filter-bar", name: "filter bar", also: ["filters", "filter chips", "filter pills", "toolbar", "facets"], cues: ["filters?\\b", "sort by", "\\b(all|any) \\w+ ?\\d+ ?[v⌄▾]"], cues: ["filters?\\b", "sort by", "\\d+ ?[v⌄▾]\\b.*\\d+ ?[v⌄▾]", ": ?(all|any(one)?)\\b"], is: "filter-bar" },
  { id: "quick-actions", name: "quick actions", also: ["shortcuts", "action list"], cues: ["quick actions"], is: "quick-actions" },
  { id: "command-palette", name: "command palette", also: ["command menu", "spotlight", "launcher", "cmd k"], cues: ["⌘ ?k", "ctrl ?\\+? ?k", "type a command", "jump to"], is: "command-palette" },
  { id: "menu", name: "menu", also: ["dropdown menu", "context menu", "popover menu", "action menu"], is: "menu" },
  { id: "button", name: "button", also: ["buttons", "call to action", "cta"], is: "button" },
  { id: "icon-button", name: "icon button", also: ["icon buttons", "round button"], is: "icon-button" },
  { id: "switch", name: "switch", looks: "small pill-shaped on and off toggle switches", also: ["toggle", "toggle switch", "on off switch"], is: "switch" },
  { id: "range-slider", name: "range slider", looks: "a horizontal track with one or two round knobs to drag", also: ["slider", "range picker", "brush", "range selector"], cues: ["[$€£]\\s?\\d+ ?[-–] ?[$€£]\\s?\\d+"], is: "range-slider" },
  { id: "kpi", name: "KPI tile", also: ["metric", "stat card", "kpi", "metric card", "number tile", "statistic"], is: "kpi" },
  { id: "kpi-band", name: "KPI band", also: ["metrics row", "stats row", "kpi row", "summary metrics"], is: "kpi-band" },
  { id: "figure", name: "figure", also: ["big number", "headline number", "readout"], is: "figure" },
  { id: "stat-row", name: "stat row", also: ["stats strip"], is: "stat-row" },
  { id: "figure-strip", name: "figure strip", also: ["metric strip"], is: "figure-strip" },
  { id: "live-now", name: "live strip", also: ["live stats", "realtime stats", "live counters"], cues: ["right now", "in queue"], is: "live-now" },
  { id: "balance", name: "balance", also: ["wallet", "credit balance", "account balance", "prepaid balance"], cues: ["balance", "wallet"], is: "balance" },
  { id: "runway", name: "runway", also: ["burn down", "balance forecast"], cues: ["runway", "days left", "burn"], is: "runway" },
  { id: "table", name: "table", also: ["data table", "data grid", "grid", "spreadsheet"], is: "table" },
  { id: "rate-table", name: "rate table", also: ["ranked table", "leaderboard"], is: "rate-table" },
  { id: "list", name: "list", also: ["feed", "item list", "activity list", "list view"], is: "list" },
  { id: "credentials", name: "API keys", also: ["api key", "credentials", "secrets", "tokens"], cues: ["api key", "secret", "~token", "sk_", "pk_", "\\*{6,}"], is: "credentials" },
  { id: "payment-card", name: "payment card", also: ["credit card", "debit card", "bank card", "card on file"], cues: ["\\b(visa|mastercard|amex)\\b", "•{3,} ?\\d{4}", "\\*{4} ?\\d{4}", "~\\d\\d ?/ ?\\d\\d"], is: "payment-card" },
  { id: "alert-board", name: "alert board", also: ["alerts", "incidents"], is: "alert-board" },
  { id: "action-queue", name: "action queue", also: ["approvals", "tasks to do", "inbox of actions"], cues: ["approve", "waiting on you", "needs? (your )?(review|attention)"], is: "action-queue" },
  { id: "deadline-strip", name: "deadline strip", also: ["due dates", "overdue"], cues: ["overdue", "due (in|today|tomorrow)"], is: "deadline-strip" },
  { id: "step-progress", name: "step progress", looks: "numbered circles joined by a line, showing steps of a process", also: ["stepper", "progress steps", "wizard steps", "timeline of stages", "progress tracker"], cues: ["\\b[1-4] \\w+ · [2-5] \\w+ · [3-6] \\w+", "step \\d", "\\d of \\d steps?"], is: "step-progress" },
  { id: "chart-line", name: "line chart", also: ["line graph", "trend chart", "time series"], is: "chart-line" },
  { id: "chart-area", name: "area chart", also: ["area graph", "filled line chart"], is: "chart-area" },
  { id: "series-explorer", name: "series explorer", also: ["interactive chart", "chart with tabs"], is: "series-explorer" },
  { id: "chart-bar", name: "bar chart", also: ["bar graph", "column chart", "histogram"], is: "chart-bar" },
  { id: "period-bars", name: "period bars", also: ["this period vs last"], is: "period-bars" },
  { id: "coverage-weeks", name: "coverage weeks", is: "coverage-weeks" },
  { id: "chart-stacked", name: "stacked bar chart", also: ["stacked chart", "stacked bars", "stacked columns"], is: "chart-stacked" },
  { id: "capacity-bars", name: "capacity bars", also: ["usage vs capacity"], is: "capacity-bars" },
  { id: "breakdown", name: "breakdown", also: ["split", "composition", "share list"], is: "breakdown" },
  { id: "share-bar", name: "share bar", also: ["stacked progress bar", "segmented bar", "proportion bar"], is: "share-bar" },
  { id: "capacity-strip", name: "capacity strip", is: "capacity-strip" },
  { id: "waterfall", name: "waterfall chart", also: ["bridge chart", "waterfall"], is: "waterfall" },
  { id: "variance-bars", name: "variance bars", also: ["diverging bar chart", "variance chart"], is: "variance-bars" },
  { id: "target-dots", name: "target dots", also: ["dot plot with target"], is: "target-dots" },
  { id: "dot-strip", name: "dot strip", also: ["dot plot", "bubble strip"], is: "dot-strip" },
  { id: "chart-donut", name: "donut chart", also: ["pie chart", "doughnut chart", "ring chart"], is: "chart-donut" },
  { id: "tally", name: "tally", also: ["status squares"], is: "tally" },
  { id: "waffle", name: "waffle chart", also: ["dot grid chart", "waffle"], is: "waffle" },
  { id: "flow", name: "flow diagram", also: ["sankey", "sankey diagram", "workflow", "node graph", "flowchart", "pipeline"], is: "flow" },
  { id: "route-map", name: "map", also: ["route map", "world map", "geo map", "globe"], is: "route-map" },
  { id: "heatmap", name: "heatmap", also: ["heat map", "activity grid", "contribution graph"], is: "heatmap" },
  { id: "lane-timeline", name: "timeline", also: ["gantt chart", "gantt", "schedule", "lane timeline", "roadmap"], is: "lane-timeline" },
  { id: "trail-board", name: "trail board", is: "trail-board" },
  { id: "gauge", name: "gauge", also: ["dial", "speedometer", "radial gauge", "score dial"], is: "gauge" },
  { id: "meter", name: "meter", also: ["progress bar", "usage bar", "quota bar", "limit bar"], cues: ["\\d+ ?(of|/) ?\\d+ ?(used|gb|mb|min)"], is: "meter" },
  { id: "sparkline", name: "sparkline", also: ["mini chart", "tiny trend"], is: "sparkline" },
  { id: "verdict", name: "verdict", also: ["summary sentence", "headline insight"], is: "verdict" },
  { id: "dialog", name: "dialog", also: ["modal", "modal dialog", "popup", "confirmation dialog", "alert dialog"], cues: ["are you sure", "cancel.*(confirm|delete|remove|continue)", "(confirm|delete|remove|continue).*cancel"], is: "dialog" },
  { id: "empty-state", name: "empty state", also: ["no data", "zero state", "blank state", "404 page", "error page"], cues: ["no (results|data|items|messages)", "nothing (here|yet)", "\\b404\\b", "not found"], is: "empty-state" },
  { id: "notifications", name: "notifications", also: ["notification panel", "activity feed", "inbox", "updates"], cues: ["notifications?", "mark all as read", "unread"], is: "notifications" },
  { id: "tag", name: "tag", also: ["badge", "label", "status pill", "chip", "tags", "badges"], is: "tag" },
  { id: "tooltip", name: "tooltip", also: ["hint", "hover label"], is: "tooltip" },

  // Inputs and forms.
  { id: "search-bar", name: "search bar", looks: "a long rounded text box with a magnifying glass icon and gray placeholder text", also: ["search box", "search field", "search input", "searchbar"], cues: ["~\\bsearch\\b", "^\\s*q\\s+\\w", "⌕", "find \\w+"], in: ["top-bar", "command-palette", "filter-bar"] },
  { id: "text-input", name: "text field", looks: "an empty rectangular text box with a label", also: ["input field", "text input", "input", "form field", "textbox"], in: ["top-up", "filter-bar", "dialog"] },
  { id: "textarea", name: "text area", also: ["multiline input", "comment box", "message box"], in: ["dialog"] },
  { id: "dropdown", name: "dropdown", looks: "a select box with a down arrow and a list of options under it", also: ["select", "select box", "combobox", "picker", "dropdown select"], cues: ["~select (an? )?\\w+", "~choose (an? )?\\w+"], in: ["filter-bar", "menu", "header"] },
  { id: "multi-select", name: "multi-select", also: ["tag input", "token field"], in: ["filter-bar", "tag"] },
  { id: "checkbox", name: "checkbox", looks: "rows of text with small square checkboxes, some of them ticked", also: ["checkboxes", "check box", "checklist"], in: ["list", "table"] },
  { id: "radio", name: "radio buttons", looks: "a list of options, each with a small round radio button, one of them selected", also: ["radio group", "radio", "option list"], in: ["top-up", "dialog"] },
  { id: "segmented", name: "segmented control", looks: "a few words in one rounded gray pill, with one option raised in white", also: ["segmented button", "button group", "toggle group", "pill switcher"], cues: ["\\b(day|week|month|quarter|year)\\b.*\\b(day|week|month|quarter|year)\\b.*\\b(day|week|month|quarter|year)\\b"], in: ["tabs", "filter-bar", "top-up"] },
  { id: "date-picker", name: "date picker", looks: "a month calendar grid of day numbers with one day highlighted", also: ["calendar picker", "date selector", "date input"], cues: ["\\b(mo|tu|we|th|fr|sa|su)\\b.*\\b(mo|tu|we|th|fr|sa|su)\\b", "\\b(su|mo) (mo|tu) (tu|we)\\b"], in: ["filter-bar", "header"] },
  { id: "date-range", name: "date range picker", also: ["date range", "period picker"], cues: ["last (7|30|90) days", "this (week|month|quarter|year)", "custom range", "\\b\\w{3} \\d{1,2} ?[-–] ?\\w{3} \\d{1,2}\\b"], cues: ["~last (7|14|30|90) days", "custom range", "\\b\\w{3} \\d{1,2} ?[-–] ?\\w{3} \\d{1,2}\\b"], in: ["filter-bar", "header"] },
  { id: "time-picker", name: "time picker", also: ["time input", "clock picker"], in: ["filter-bar"] },
  { id: "color-picker", name: "color picker", also: ["swatches", "hex color input"], cues: ["#[0-9a-f]{6}\\b", "\\bhex\\b", "\\brgb\\b"], in: [] },
  { id: "file-upload", name: "file upload", looks: "a dashed outline box with an upload arrow and drag and drop text", also: ["upload", "dropzone", "drag and drop", "file drop"], cues: ["upload", "drag (and|&) drop", "drop files?", "browse files?", "choose (a )?file"], in: [] },
  { id: "login-form", name: "sign-in form", looks: "a sign in form with email and password fields and a button", also: ["login", "login form", "sign in", "log in", "auth form"], cues: ["sign ?in", "log ?in", "password", "forgot", "remember me", "continue with (google|apple|github)"], in: ["dialog"] },
  { id: "signup-form", name: "sign-up form", also: ["register", "create account", "sign up"], cues: ["sign ?up", "create (an )?account", "already have an account"], in: ["dialog"] },
  { id: "form", name: "form", looks: "a form with several labeled text fields and a submit button", also: ["settings form", "input form", "contact form"], cues: ["\\bsave\\b.*\\bcancel\\b", "required", "\\bsubmit\\b"], in: ["dialog", "top-up"] },
  { id: "otp", name: "code input", looks: "a row of six square boxes for entering digits", also: ["otp", "verification code", "pin input", "one-time code"], cues: ["verification code", "\\botp\\b", "enter (the )?code", "resend"], in: [] },
  { id: "stepper-input", name: "number stepper", also: ["quantity input", "number input", "plus minus"], in: ["top-up"] },
  { id: "rating", name: "rating", looks: "a row of yellow stars with a score", also: ["star rating", "stars", "reviews"], cues: ["★", "\\d\\.\\d ?(stars?|★)", "\\d+ reviews"], in: [] },
  { id: "rich-text-editor", name: "text editor", also: ["rich text editor", "wysiwyg", "editor toolbar", "markdown editor"], in: [] },
  { id: "code-block", name: "code block", looks: "lines of colored code on a dark background", also: ["code snippet", "code editor", "terminal", "console"], cues: ["\\bimport\\b.*[{:]", "\\b(npx|npm|pnpm|yarn)\\b", "\\b(npm|npx|pnpm|yarn|curl|git) ", "import .* from", "const \\w+ =", "function\\s*\\(", "</?\\w+>"], in: ["credentials"] },
  { id: "chat-input", name: "chat input", also: ["message composer", "prompt box", "ask anything"], cues: ["ask (me )?anything", "type a message", "send a message", "message \\w+"], in: [] },
  { id: "voice", name: "voice input", also: ["microphone", "voice recorder", "waveform"], in: [] },
  { id: "password-strength", name: "password strength meter", cues: ["(weak|strong) password"], in: ["meter"] },

  // Navigation.
  { id: "breadcrumb", name: "breadcrumb", looks: "one line of small page names separated by slashes", also: ["breadcrumbs", "path"], cues: ["^\\s*home\\s*[/›>]", "\\w+ ?[/›>] ?\\w+ ?[/›>] ?\\w+"], in: ["header", "top-bar"] },
  { id: "pagination", name: "pagination", mass: true, looks: "a row of small page number buttons between previous and next", also: ["pager", "page numbers"], cues: ["(prev|previous|‹|«).*\\b[1-9]\\b.*(next|›|»)", "\\b1 2 3\\b", "page \\d+ of \\d+", "showing \\d+.?\\d* of \\d+", "rows per page"], in: ["table", "list"] },
  { id: "mega-menu", name: "mega menu", also: ["dropdown navigation"], in: ["menu", "top-bar"] },
  { id: "footer", name: "footer", also: ["site footer", "page footer"], cues: ["©", "all rights reserved", "privacy policy", "terms of (service|use)"], in: [] },
  { id: "hamburger", name: "hamburger menu", also: ["menu icon"], in: ["mobile-header", "top-bar"] },
  { id: "link", name: "link", also: ["text link", "hyperlink"], in: ["button"] },
  { id: "anchor-nav", name: "table of contents", also: ["on this page", "toc", "anchor links"], cues: ["on this page", "contents"], in: ["sidebar"] },
  { id: "back-button", name: "back button", also: ["back link"], cues: ["^\\s*[←<]?\\s*back\\b"], in: ["mobile-header", "header"] },
  { id: "account-menu", name: "account menu", also: ["profile menu", "user menu", "avatar menu"], cues: ["sign out", "log out", "my account"], in: ["menu", "top-bar"] },

  // Feedback and status.
  { id: "toast", name: "toast", looks: "a small dark rounded message bar with a short line of text", also: ["snackbar", "notification toast", "popup message"], cues: ["\\bundo\\b", "changes saved"], in: ["notifications"] },
  { id: "banner", name: "banner", also: ["alert banner", "announcement bar", "info bar", "callout"], cues: ["^\\s*(heads up|note|warning|new)[:!]", "learn more"], in: ["verdict", "alert-board"] },
  { id: "alert", name: "alert", also: ["inline alert", "warning", "error message", "message box"], cues: ["something went wrong", "try again"], in: ["alert-board", "verdict"] },
  { id: "progress-bar", name: "progress bar", looks: "a thin horizontal bar partly filled with color, with a percentage", also: ["loading bar", "upload progress"], cues: ["uploading", "\\d+ ?% (done|complete|uploaded)"], is: "meter" },
  { id: "spinner", name: "loading spinner", also: ["loader", "spinner", "loading indicator"], cues: ["loading"], in: [] },
  { id: "skeleton", name: "skeleton loader", also: ["skeleton", "placeholder loading", "shimmer"], in: [] },
  { id: "status-dot", name: "status indicator", also: ["status dot", "online indicator", "presence"], cues: ["~online", "~offline", "~away", "~busy"], in: ["tag", "list"] },
  { id: "badge-count", name: "count badge", also: ["notification badge", "counter", "unread count"], in: ["icon-button", "sidebar"] },
  { id: "progress-ring", name: "progress ring", also: ["circular progress", "radial progress", "ring"], in: ["gauge", "chart-donut"] },
  { id: "callout", name: "callout", also: ["highlight box", "insight"], in: ["verdict"] },
  { id: "cookie-banner", name: "cookie banner", looks: "a wide notice about cookies with accept and reject buttons", also: ["consent banner"], cues: ["cookies?", "accept all", "reject all"], in: [] },

  // Overlays.
  { id: "popover", name: "popover", also: ["popup panel", "flyout"], in: ["menu", "tooltip"] },
  { id: "sheet", name: "bottom sheet", also: ["action sheet"], in: ["drawer", "menu"] },
  { id: "lightbox", name: "lightbox", also: ["image viewer", "gallery viewer"], in: [] },

  // Content and data.
  { id: "avatar", name: "avatar", looks: "a row of overlapping round profile pictures", also: ["profile picture", "user photo", "avatar group", "avatars"], cues: ["(^| · )\\+\\d{1,2}( · |$)"], in: ["action-queue", "list", "top-bar"] },
  { id: "user-card", name: "profile card", looks: "a card with a round profile photo, a person's name and a follow button", also: ["user card", "contact card", "profile", "team member card"], cues: ["followers", "following", "joined", "member since"], in: ["card", "list"] },
  { id: "pricing", name: "pricing table", looks: "price plan cards side by side, each with a price per month and a button", also: ["pricing", "plans", "pricing cards", "plan comparison"], cues: ["/ ?(mo|month|yr|year)\\b", "per (month|user|seat)", "most popular", "choose plan"], in: ["card"] },
  { id: "product-card", name: "product card", looks: "a card with a large product photo, a name, a price and a button", also: ["product tile", "shop item", "listing card"], cues: ["add to cart", "buy now", "in stock", "free shipping"], in: ["card"] },
  { id: "cart", name: "shopping cart", also: ["cart", "basket", "checkout", "order summary"], cues: ["subtotal", "checkout", "shipping", "order summary", "add to cart"], in: ["top-up", "card"] },
  { id: "invoice", name: "invoice", also: ["receipt", "bill"], cues: ["invoice", "bill to", "due date", "amount due", "receipt"], in: ["table", "card"] },
  { id: "transaction-list", name: "transactions", also: ["transaction list", "payments list", "activity"], cues: ["[+-−] ?[$€£৳]\\s?\\d", "transactions?", "payments?"], cues: ["transactions?"], in: ["list", "table"] },
  { id: "chat", name: "chat", looks: "speech bubbles on the left and on the right", also: ["messages", "conversation", "chat window", "messenger", "chat bubbles"], cues: ["typing", "\\bseen\\b", "delivered"], in: ["list"] },
  { id: "comment", name: "comments", also: ["comment thread", "replies", "discussion"], cues: ["\\breply\\b", "\\d+ (comments|replies)", "\\d+ ?(m|h|d) ago"], in: ["list", "notifications"] },
  { id: "email", name: "email", also: ["inbox", "mail", "email list"], cues: ["~\\b(inbox|sent|drafts|spam)\\b", "\\bre: "], in: ["list"] },
  { id: "calendar", name: "calendar", looks: "a calendar with days of the week and events", also: ["month view", "week view", "schedule calendar", "agenda"], cues: ["~\\b(mon|tue|wed|thu|fri|sat|sun)\\b.*\\b(mon|tue|wed|thu|fri|sat|sun)\\b", "~\\b(january|february|march|april|may|june|july|august|september|october|november|december) \\d{4}"], in: ["heatmap", "lane-timeline"] },
  { id: "kanban", name: "kanban board", looks: "columns of small cards under column titles", also: ["board", "kanban", "task board", "columns board"], cues: ["to ?do.*in progress", "in progress.*\\bdone\\b", "~backlog"], in: ["action-queue", "list"] },
  { id: "task-list", name: "task list", also: ["to-do list", "todo", "checklist", "tasks"], cues: ["\\bto ?do\\b"], in: ["list", "action-queue"] },
  { id: "file-list", name: "file list", also: ["files", "documents", "attachments", "file manager"], cues: ["\\.(pdf|png|jpe?g|docx?|xlsx?|csv|zip|fig)\\b", "\\d+(\\.\\d+)? ?(kb|mb|gb)\\b"], in: ["list", "table"] },
  { id: "image-gallery", name: "image gallery", looks: "a grid of photo thumbnails", also: ["gallery", "photo grid", "thumbnails", "media grid"], in: [] },
  { id: "photo", name: "photo", looks: "a photograph", also: ["image", "picture", "photograph", "hero image", "illustration"], in: [] },
  { id: "video-player", name: "video player", looks: "a dark video frame with a play button and a progress bar at the bottom", also: ["video", "media player", "player controls"], cues: ["\\d{1,2}:\\d\\d ?/ ?\\d{1,2}:\\d\\d", "~\\b(play|pause)\\b"], in: [] },
  { id: "audio-player", name: "audio player", also: ["music player", "podcast player", "now playing"], cues: ["now playing", "\\d:\\d\\d ?/ ?\\d:\\d\\d"], in: [] },
  { id: "testimonial", name: "testimonial", also: ["quote", "review card", "customer quote"], in: ["card"] },
  { id: "feature-list", name: "feature list", also: ["features", "feature grid", "benefits"], in: ["card", "list"] },
  { id: "hero", name: "hero section", also: ["hero", "landing page header", "marketing header", "above the fold"], cues: ["sign up free", "book a demo", "try (it )?(for )?free", "start free"], in: [] },
  { id: "landing-page", name: "landing page", also: ["website", "marketing page", "homepage"], in: [] },
  { id: "logo-cloud", name: "logo cloud", also: ["trusted by", "customer logos"], cues: ["trusted by", "used by"], in: [] },
  { id: "faq", name: "FAQ", looks: "a list of questions with plus and minus signs on the right", also: ["accordion", "frequently asked questions", "collapsible list", "expandable list"], cues: ["\\?[^?]{0,80} · [^?]{3,80}\\?", "faq", "frequently asked", "\\?\\s*[+⌄v]\\s*$"], in: ["list"] },
  { id: "accordion", name: "accordion", looks: "a list of questions with plus and minus signs on the right", also: ["collapsible", "expandable section", "disclosure"], cues: ["\\?[^?]{0,80} · [^?]{3,80}\\?"], in: ["list"] },
  { id: "description-list", name: "details list", also: ["key value list", "properties", "metadata", "description list", "specs"], in: ["card", "drawer"] },
  { id: "settings", name: "settings page", also: ["preferences", "settings", "account settings"], cues: ["settings", "preferences", "notifications? (on|off)"], in: ["switch", "card"] },
  { id: "onboarding", name: "onboarding", mass: true, also: ["welcome screen", "getting started", "setup checklist"], cues: ["let'?s (get|set)"], in: ["step-progress", "empty-state"] },
  { id: "checklist", name: "setup checklist", also: ["progress checklist"], cues: ["\\d of \\d (done|complete)"], in: ["step-progress", "list"] },
  { id: "leaderboard", name: "leaderboard", also: ["ranking", "top performers", "top list"], cues: ["#\\s?1\\b", "\\brank\\b", "top \\d+"], is: "rate-table" },
  { id: "comparison", name: "comparison table", also: ["compare", "feature comparison"], cues: ["✓.*✗|✓.*✕|compare"], in: ["table"] },
  { id: "tree", name: "tree view", also: ["file tree", "nested list", "folders"], in: ["sidebar", "list"] },
  { id: "org-chart", name: "org chart", also: ["hierarchy", "tree diagram"], in: ["flow"] },
  { id: "map-pins", name: "location map", also: ["store locator", "map with pins", "geolocation"], is: "route-map" },
  { id: "weather", name: "weather widget", also: ["forecast", "weather"], cues: ["°", "forecast", "humidity", "wind"], in: ["card"] },
  { id: "clock", name: "clock", also: ["timer", "countdown", "stopwatch"], cues: ["\\d\\d ?: ?\\d\\d ?: ?\\d\\d", "countdown"], in: ["figure", "live-now"] },
  { id: "qr-code", name: "QR code", also: ["qr", "barcode"], in: [] },
  { id: "keyboard-shortcut", name: "keyboard shortcut", also: ["kbd", "shortcut keys", "hotkey"], cues: ["⌘", "ctrl ?\\+", "⇧", "⌥"], in: ["command-palette", "menu"] },
  { id: "divider", name: "divider", also: ["separator", "rule"], in: [] },
  { id: "icon", name: "icon", also: ["icons", "symbol", "glyph", "icon set"], in: ["icon-button"] },
  { id: "logo", name: "logo", also: ["brand mark", "wordmark"], in: ["sidebar", "top-bar"] },
  { id: "typography", name: "text block", mass: true, also: ["paragraph", "heading", "article", "blog post", "copy"], in: ["verdict", "empty-state"] },
  { id: "social-post", name: "social post", also: ["tweet", "post", "feed post", "story"], cues: ["\\d+ (likes|retweets|reposts|shares)"], in: ["card", "list"] },
  { id: "notification-item", name: "notification", also: ["alert item", "activity item"], in: ["notifications", "list"] },

  // Charts beyond Kaaru's set.
  { id: "scatter", name: "scatter plot", also: ["scatter chart", "bubble chart", "scatter"], in: ["dot-strip", "target-dots"] },
  { id: "radar", name: "radar chart", also: ["spider chart", "spider web chart"], in: [] },
  { id: "funnel", name: "funnel chart", also: ["funnel", "conversion funnel"], cues: ["funnel", "conversion"], in: ["breakdown", "flow"] },
  { id: "treemap", name: "treemap", also: ["tree map"], in: ["breakdown", "waffle"] },
  { id: "candlestick", name: "candlestick chart", also: ["stock chart", "ohlc", "trading chart"], cues: ["\\b(btc|eth|usd|usdt)\\b", "~\\b(open|high|low|close)\\b"], in: ["chart-line"] },
  { id: "progress-steps-circle", name: "radial bar chart", also: ["radial bars", "circular bars"], in: ["gauge", "chart-donut"] },
  { id: "bullet-chart", name: "bullet chart", also: ["bullet graph"], in: ["meter", "target-dots"] },
  { id: "box-plot", name: "box plot", also: ["boxplot", "whisker chart"], in: ["dot-strip"] },
  { id: "histogram", name: "histogram", also: ["distribution chart"], is: "chart-bar" },
  { id: "chart-axis", name: "chart", also: ["graph", "chart", "plot", "data visualization"], cues: ["~\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\b.*\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\b.*\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\b, \\b(mon|tue|wed|thu|fri)\\b.*\\b(mon|tue|wed|thu|fri)\\b.*\\b(mon|tue|wed|thu|fri)\\b, \\b(w|q)\\d{1,2}\\b.*\\b(w|q)\\d{1,2}\\b, \\d+ ?k\\b.*\\d+ ?k\\b.*\\d+ ?k\\b"], in: ["chart-line", "chart-bar", "chart-area"] },

  // Whole screens.
  { id: "dashboard", name: "dashboard", also: ["admin dashboard", "analytics dashboard", "admin panel", "overview page"], in: ["sidebar", "top-bar", "kpi-band", "card"] },
  { id: "mobile-screen", name: "phone screen", also: ["mobile app", "mobile screen", "ios app", "android app", "app screen"], in: ["mobile-header", "tab-bar"] },
  { id: "checkout", name: "checkout page", also: ["payment form", "checkout"], cues: ["pay now", "place order", "card number", "billing address"], in: ["top-up", "payment-card"] },
  { id: "profile-page", name: "profile page", also: ["user profile", "account page"], in: ["header", "card"] },
  { id: "auth-page", name: "sign-in page", also: ["login page", "auth screen"], cues: ["welcome back", "sign ?in to"], in: ["dialog"] },
  { id: "docs-page", name: "docs page", also: ["documentation", "help center", "knowledge base"], cues: ["documentation", "docs", "api reference", "getting started"], in: ["sidebar"] },
  { id: "inbox-page", name: "inbox", also: ["mail client", "messages page"], in: ["list", "sidebar"] },
  { id: "editor", name: "design editor", also: ["canvas editor", "design tool", "builder", "whiteboard"], cues: ["~layers", "~frame", "~canvas", "~export"], in: ["flow"] },
  { id: "ai-chat", name: "AI chat", also: ["chatbot", "assistant", "copilot", "chat with ai"], cues: ["ask (me )?anything", "how can i help", "copilot", "assistant", "regenerate"], in: ["list"] },
  { id: "error-page", name: "error page", also: ["404", "500 page", "not found page"], cues: ["page not found", "something went wrong"], is: "empty-state" },
]

/** Word lookup: name, plural-ish and synonyms to an entry, for matching described text. */
export function worldIndex() {
  const byId = new Map(WORLD.map((w) => [w.id, w]))
  const phrases = []
  for (const w of WORLD) for (const p of [w.name, ...(w.also ?? [])]) phrases.push([p.toLowerCase(), w.id])
  // Longest first, so "stacked bar chart" wins over "bar chart".
  phrases.sort((a, b) => b[0].length - a[0].length)
  const cues = WORLD.filter((w) => w.cues?.length).map((w) => ({
    id: w.id,
    res: w.cues.map((c) => ({ re: new RegExp(c.replace(/^~/, ""), "i"), strength: c.startsWith("~") ? 0.3 : 1 })),
  }))
  return { byId, phrases, cues }
}
