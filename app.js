const navigation = document.querySelector("#navigation");
const lesson = document.querySelector("#lesson");

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function moduleLink(index, label) {
  const link = element("a", label);
  link.href = "#tema-" + (index + 1);
  return link;
}

for (const [index, item] of lessons.entries()) {
  const link = moduleLink(index);
  link.append(element("span", String(index + 1).padStart(2, "0"), "num"), element("span", item.short));
  navigation.append(link);
}

function visual([caption, columns, rows], index) {
  const figure = element("figure", "", "visual");
  const title = element("figcaption", caption);
  const wrapper = element("div", "", "table-wrap");
  const table = element("table");
  const header = table.createTHead().insertRow();
  for (const column of columns) {
    const cell = element("th", column);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    const key = element("th", row[0]);
    key.scope = "row";
    tr.append(key);
    for (const value of row.slice(1)) tr.append(element("td", value));
  }
  wrapper.append(table);
  figure.append(title);
  const flows = {
    2: ["Опис", "Вимірювання", "Перепроєктування", "Перевірка"],
    5: ["Переговори", "Пропозиція", "Погодження", "Закриття"],
    7: ["Тригер", "Фільтр", "Дія"]
  };
  if (flows[index]) {
    const flow = element("div", "", "flow");
    for (const [position, label] of flows[index].entries()) {
      if (position > 0) {
        const arrow = element("b", "→");
        arrow.setAttribute("aria-hidden", "true");
        flow.append(arrow);
      }
      flow.append(element("span", label));
    }
    figure.append(flow);
  }
  figure.append(wrapper);
  return figure;
}

function references(item) {
  const section = element("section", "", "sources");
  section.append(element("h3", "Використані джерела"));
  for (const [label, entries] of [["Українською", item.ua], ["Англійською", item.en]]) {
    section.append(element("div", label, "lang"));
    const list = element("ul");
    for (const [name, url] of entries) {
      const li = element("li");
      const link = element("a", name);
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", name + " (відкривається в новій вкладці)");
      li.append(link);
      list.append(li);
    }
    section.append(list);
  }
  return section;
}

function render(scroll) {
  const match = location.hash.match(/^#tema-([1-8])$/);
  const index = match ? Number(match[1]) - 1 : 0;
  const item = lessons[index];
  for (const [position, link] of Array.from(navigation.children).entries()) {
    if (position === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (lesson.dataset.index !== String(index)) {
    const heading = element("h2", item.title);
    heading.id = "lesson-title";
    const theory = element("div", "", "theory");
    const outline = element("details", "", "outline");
    const topicList = element("ul");
    outline.append(element("summary", "Зміст модуля"), topicList);
    for (const [title, content] of item.sections) {
      const sectionHeading = element("h3", title);
      sectionHeading.tabIndex = -1;
      const jump = element("button", title);
      jump.type = "button";
      jump.addEventListener("click", () => {
        sectionHeading.focus({preventScroll: true});
        sectionHeading.scrollIntoView({block: "start"});
      });
      const entry = element("li");
      entry.append(jump);
      topicList.append(entry);
      theory.append(sectionHeading, element("p", content));
    }
    const terms = element("section", "", "terms");
    terms.append(element("h3", "Ключові поняття"));
    for (const [term, definition] of item.terms) {
      const details = element("details");
      details.append(element("summary", term), element("p", definition));
      terms.append(details);
    }
    const pager = element("nav", "", "lesson-nav");
    pager.setAttribute("aria-label", "Перехід між темами");
    if (index > 0) pager.append(moduleLink(index - 1, "← Попередня тема"));
    if (index < lessons.length - 1) pager.append(moduleLink(index + 1, "Наступна тема →"));
    lesson.replaceChildren(element("p", "САМОСТІЙНЕ ВИВЧЕННЯ № " + (index + 1), "kicker"),
      heading, element("p", item.intro, "lede"), outline, theory, visual(item.visual, index), terms, references(item), pager);
    lesson.dataset.index = index;
  }
  if (match && scroll) {
    lesson.tabIndex = -1;
    lesson.focus({preventScroll: true});
    lesson.scrollIntoView();
  }
}

window.addEventListener("hashchange", () => render(true));
document.addEventListener("click", event => {
  if (event.target.closest("a")?.getAttribute("href") === location.hash && /^#tema-[1-8]$/.test(location.hash)) render(true);
});
render(Boolean(location.hash));
