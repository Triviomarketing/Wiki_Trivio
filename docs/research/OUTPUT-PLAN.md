# Wiki Trivio — approved scope from user request

Source: https://wiki.trivio.ru. Destination: this workspace, localhost, original pathnames (case-insensitive aliases). Complete published wiki, exact text/images/order/layout with TT Neoris. No Tilda runtime or live page embedding. User explicitly asked to implement all content now; this is a migration with prescribed design, not discovery of a new website.

Implementation: dependency-free HTML/CSS/JavaScript and Node static server; Python importer captures published content and downloads assets, content JSON separated from navigation and rendering. Existing workspace contains no application, no routes are replaced.

Shared components: sidebar with main/company/trip/bots panels; mobile drawer; article rendering; galleries; native dialog for screenshots and video; next-section navigation. Desktop source: white cards radius 20, blue #0055fe, text #4a4a4a; Neoris 14/20 article body at middle widths, title 30/30, card section titles 16/16. Original responsive cutoffs 480,640,960,1200,1800. Sidebar width 200 at tablet, 240 at desktop; gutter 10/20.

Acceptance: all published navigable pages discovered recursively plus sitemap; original text retained; assets local; internal links resolve; sidebar and next section work without reload; back/forward and deep links work; dialogs and sliders work with keyboard; mobile content and actions preserved; no Tilda runtime requests.
