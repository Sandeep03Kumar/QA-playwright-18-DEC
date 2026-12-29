# 1. Value Delivered

Your server now greets the callers who ask for a good evening with exactly that reply — a success status, plain text, twelve bytes and no stray line break — and it answers every other path exactly as it did before, down to the byte. With the greeting you also own the proof of it. Before this work the server gave one unconditional answer to every request and no check existed to confirm it, so anyone who touched the server had to start it and ask each path by hand to see whether the reply was still right.

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "layout": "dagre", "htmlLabels": true, "flowchart": {"theme": "base", "look": "classic", "htmlLabels": true, "padding": 3, "nodeSpacing": 16, "rankSpacing": 22, "diagramPadding": 2, "wrappingWidth": 200}, "themeVariables": {"fontSize": "15px", "primaryColor": "#F4F1FE", "primaryTextColor": "#333333", "primaryBorderColor": "#F4F1FE", "lineColor": "#5B39F3"}, "themeCSS": ".nodeLabel { display: block; box-sizing: border-box; width: 172px; padding: 10px 0 } .nodeLabel b { display: block; font-size: 28px; line-height: 34px; font-weight: 600; color: #5B39F3 }"}}%%
flowchart LR
    tile0["<b>15</b>engineer-hours"] ~~~ tile1["<b>$1,500</b>cost avoided"] ~~~ tile2["<b>4 hours</b>Blitzy run time"]
```

**Who the work holds, and for how long.** One block is one engineer for one calendar day.

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "gantt": {"displayMode": "compact", "useWidth": 600, "barHeight": 16, "barGap": 0, "topPadding": 28, "leftPadding": 184, "rightPadding": 28, "gridLineStartPadding": 4, "fontSize": 15, "sectionFontSize": 15, "topAxis": true}, "themeVariables": {"taskBkgColor": "#2D1C77", "activeTaskBkgColor": "#5B39F3", "taskTextOutsideColor": "#333333", "taskTextDarkColor": "#333333", "sectionBkgColor": "#FFFFFF", "altSectionBkgColor": "#FFFFFF", "sectionBkgColor2": "#FFFFFF", "titleColor": "#333333", "textColor": "#666666"}, "themeCSS": ".task { stroke: #FFFFFF; stroke-width: 2px; rx: 3px } .active0 { stroke-width: 0 } .taskText, .taskTextOutsideRight, .taskTextOutsideLeft, .grid .tick, .grid ~ .grid .domain { display: none } .grid .domain { display: block; stroke: #FFFFFF; stroke-width: 3000px } .grid ~ .grid .tick { display: block } .grid .tick line { stroke: #E4DEFD } .grid .tick text { font-size: 12px; transform: translateY(-5px) } .activeText0 { display: block } .activeText0:not(.taskTextOutsideRight) { fill: #FFFFFF !important } .sectionTitle0 { transform: translateX(-10px) } .task1 { transform: translateY(8px) } .task2 { transform: translateY(16px) } .task3 { transform: translateY(24px) } .sectionTitle1 { transform: translate(-10px, 8px) } .sectionTitle2 { transform: translate(-10px, 16px) } .sectionTitle3 { transform: translate(-10px, 24px) }"}}%%
gantt
    dateFormat YYYY-MM-DD
    axisFormat Day %-d
    tickInterval 1day
    weekday monday
    todayMarker off
    section Blitzy, 0.2 days
    none of your engineers :active, 2001-01-01, 4.7h
    section 1 engineer, 2.6 days
    held :2001-01-01, 24h; held :2001-01-02, 24h; held :2001-01-03, 14.3h
```

That outcome is 1.9 working days of one engineer's time that your team did not have to spend. With an AI coding assistant, this work would have held one of your engineers for the whole of it, starting each piece, steering it and checking what came back. With Blitzy your engineers were free for other work while it was built, having approved the plan beforehand and reviewed the pull request afterwards.

For a team with a roadmap already running, that freedom is what the work is worth: the change landed already proven while your people stayed on the work only they can do, and the effort of checking the server still answers correctly went with it.

# 2. What You Can Do Now

Your team can now confirm on demand that the server answers correctly rather than trusting a hand check: one run starts the real server, questions it, compares what comes back byte for byte and stops it again. Alongside that, your callers have a second greeting to ask for, and everyone already using the server keeps the answer they have always had.

**Completed hours by capability.**

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "xyChart": {"width": 600, "height": 152, "showDataLabel": true, "showDataLabelOutsideBar": true, "plotReservedSpacePercent": 45, "xAxis": {"labelFontSize": 15, "labelPadding": 8, "showTick": false, "axisLineWidth": 1}, "yAxis": {"showLabel": false, "showTick": false, "showTitle": false, "showAxisLine": false}}, "themeVariables": {"xyChart": {"backgroundColor": "#FFFFFF", "plotColorPalette": "#5B39F3", "xAxisLabelColor": "#333333", "xAxisLineColor": "#C9C2E8", "dataLabelColor": "#333333"}}, "themeCSS": ".left-axis text { font-size-adjust: 0.52 } .bar-plot-0 text { font-size: 15px; font-weight: 600 } .bar-plot-0 rect { rx: 2px }"}}%%
xychart-beta horizontal
    x-axis ["Prove both greetings on demand", "Greet evening callers properly", "Keep every other reply unchanged", "Start and stop without leftovers"]
    y-axis 0 --> 14
    bar [11, 2, 1, 1]
```

| Capability | What it gives you | Hours | Value |
|---|---|---|---|
| Prove both greetings on demand | Anyone on your team can confirm in a single run that the server starts cleanly, answers both greetings with the right status, media type and exact bytes, writes nothing to its error output and gives its port back when stopped. A change that alters either reply now fails that check, so it is caught the next time the check runs instead of passing unnoticed. | 11 | $1,100 |
| Greet evening callers properly | A caller who asks for a good evening gets that greeting: success status, plain text, and exactly twelve bytes with no trailing line break. Clients that check the reply byte for byte or depend on its length can rely on it. | 2 | $200 |
| Keep every other reply unchanged | Everyone already using the server sees what they saw before — the same status, the same media type and the same fourteen bytes on the paths they use and on any path the greeting does not name. Nothing that depends on the existing answer has to change. | 1 | $100 |
| Start and stop without leftovers | The server comes up reliably, announces that it is ready and writes nothing to its error output, and it hands its port back when stopped, so the next start or check is never blocked by the last one. | 1 | $100 |

# 3. What Is On Your Branch

Your branch carries 196 billed lines in two categories: a small change to the code your product runs, and the check that holds its behaviour in place. Code, comments and removed lines are billed, and blank lines are not.

**Billed lines by category.**

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "sankey": {"width": 380, "height": 92, "nodeWidth": 8, "nodePadding": 22, "showValues": false, "labelStyle": "outlined", "nodeAlignment": "justify", "linkColor": "#5B39F3"}, "themeVariables": {"mainBkg": "#FFFFFF"}, "themeCSS": ".node:first-child rect { paint-order: stroke; stroke: #FFFFFF; stroke-width: 3000px } .node rect { fill: #5B39F3 } .link { mix-blend-mode: normal !important } .link path { stroke-opacity: 0.35 } .node-labels text { font-size: 15px } .node-labels .sankey-label-bg { font-size: 17px; opacity: 0 }"}}%%
sankey-beta
"196 billed lines","Production code, 6",6
"196 billed lines","Tests, 190",190
```

| Category | Files | Code | Comments | Removed | Blank |
|---|---|---|---|---|---|
| Production code | 1 | 6 | 0 | 0 | 1 |
| Tests | 1 | 169 | 21 | 0 | 16 |

Production code is the server you deploy: six billed lines that put a second reply beside the answer the handler already gave, with the existing answer left where it was. For the people who maintain your service, that means the running code is still small enough to read in one sitting and the behaviour it gained is narrow — one more reply, written in the same style as the one next to it, so there is nothing new to learn before changing it.

Tests are the larger part of what you own, 190 of the 196 billed lines, and they are the part a maintainer will use most: a check that states both answers exactly and can be run again whenever the server changes. It is built only on what ships with Node.js, so the branch adds nothing to install, nothing to a dependency list and no build step for a maintainer to reproduce. What the two categories do in detail is in the Project Guide.

# 4. How It Was Proven

The work reached you already checked. The 15 completed hours include the testing, review and corrections your own engineers would have carried out, so that effort is part of what the figures spared them rather than work still ahead of your team.

**How the work was checked.**

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "layout": "dagre", "htmlLabels": true, "flowchart": {"theme": "base", "look": "classic", "htmlLabels": true, "padding": 3, "nodeSpacing": 16, "rankSpacing": 22, "diagramPadding": 2, "wrappingWidth": 200}, "themeVariables": {"fontSize": "15px", "primaryColor": "#F4F1FE", "primaryTextColor": "#333333", "primaryBorderColor": "#F4F1FE", "lineColor": "#5B39F3"}, "themeCSS": ".nodeLabel { display: block; box-sizing: border-box; width: 120px; padding: 10px 0 } .nodeLabel b { display: block; font-size: 28px; line-height: 34px; font-weight: 600; color: #5B39F3 }"}}%%
flowchart LR
    tile0["<b>11</b>reviews"] --> tile1["<b>8</b>test runs"] --> tile2["<b>10</b>issues found"] --> tile3["<b>5</b>tests passing"]
```

Eleven reviews read the delivered code against your plan and the project's own rules. Eight test runs started the finished product and exercised it the way its callers and the systems that rely on it do. Between them they turned up 10 issues, and each was corrected before delivery; none of the points the Project Guide leaves open for your team concerns either reply.

Five tests pass against the finished work, and what they establish is what your team can lean on: that a good-evening request returns the success status, the plain-text media type and exactly twelve bytes with no trailing line break; that the original answer is byte for byte what it was on the paths that already used it; and that the server starts cleanly, announces that it is ready, writes nothing to its error output and hands its port back when it stops. The check also refuses to begin while its port is occupied, so a busy machine cannot be mistaken for a broken greeting.

# 5. How We Calculated This

Every figure above rests on the following, so you can put in your own rate or your own team and reach your own answer.

- **The hours — 15.** What an engineer working with an AI coding assistant would need for the completed work, with its testing, review and corrections included. It is the completed hours the Project Guide states.
- **The cost avoided — $1,500.** Those 15 hours at $100 an hour. This is the engineering cost avoided, before the price of Blitzy.
- **The working time — 1.9 working days.** Those 15 hours for one engineer who works 8 hours a day, 40 hours a week and 2,080 hours a year. Working days count no weekends; the calendar days in the comparison do.
- **The calendar days — 2.6 for one engineer, 0.2 for Blitzy.** One engineer works 8 hours a day on 5 of every 7 calendar days, which puts 15 hours of work 2.6 calendar days out. Blitzy's 4 hours of work are 0.2 of a calendar day.
- **Who the work ties up.** Blitzy ties up no engineer while the run works. The time your team spends approving the plan beforehand and reviewing the pull request afterwards is not counted in this report.
- **Blitzy's run time — 4 hours.** Each clock hour in which the run was working, leaving out the hours it waited. It works around the clock, so 24 of those hours are one calendar day.
- **The lines — 196.** The lines this delivery is billed for at commit fb211082c2a90f31f9eee6a9a4ecdbab1ea8fdf7. The bill also charges the current Project Guide and the current Value Report once each, and those lines are not in the figures here.
