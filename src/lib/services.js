// Checks the service list so a typo stops the build instead of making a broken page.
const GROUPS = ['plumbing', 'air'];
const REQUIRED = ['name', 'title', 'lead', 'summary', 'icon', 'startingAt'];
const LISTS = { signs: ['sign', 'means'], work: ['title', 'text'], prices: ['item', 'price'], faq: ['q', 'a'] };

export function checkServices(services) {
  const seen = new Set();
  for (const service of services) {
    const slug = service.slug ?? '';
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Service slug "${slug}" must be lowercase words joined by hyphens.`);
    }
    if (seen.has(slug)) throw new Error(`Service slug "${slug}" is used twice.`);
    seen.add(slug);
    for (const field of REQUIRED) {
      if (!service[field]) throw new Error(`Service "${slug}" has no ${field}.`);
    }
    if (!GROUPS.includes(service.group)) {
      throw new Error(`Service "${slug}" has group "${service.group}"; use ${GROUPS.join(' or ')}.`);
    }
    for (const [list, keys] of Object.entries(LISTS)) {
      const rows = service[list];
      if (!Array.isArray(rows) || rows.length === 0) throw new Error(`Service "${slug}" has no ${list}.`);
      rows.forEach((row, index) => {
        for (const key of keys) {
          if (!row[key]) throw new Error(`Service "${slug}", ${list} ${index + 1}, has no ${key}.`);
        }
      });
    }
    if (service.photo && !(service.photo.name && service.photo.alt && service.photo.slotAlt)) {
      throw new Error(`Service "${slug}" has a photo without a name, alt or slotAlt.`);
    }
  }
  return services;
}

// Each problem on the home page must point at a real service.
export function checkProblems(problems, services) {
  const slugs = new Set(services.map((service) => service.slug));
  problems.forEach((row, index) => {
    if (!row.problem || !row.icon) throw new Error(`Problem ${index + 1} needs text and an icon.`);
    if (!slugs.has(row.service)) throw new Error(`Problem "${row.problem}" points at unknown service "${row.service}".`);
  });
  return problems;
}
