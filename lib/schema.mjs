// Knowledge module contract. The validator enforces both shape (frontmatter)
// and substance (required sections with a minimum amount of real content), so
// that additions cannot pass as empty placeholders or buzzword filler.

export const KNOWLEDGE_DIRS = ['core', 'intelligence', 'disciplines', 'methodologies', 'styles', 'techniques', 'motion', 'workflows', 'templates/prompts'];

export const MODULE_TYPES = ['core', 'intelligence', 'discipline', 'methodology', 'style', 'technique', 'motion', 'workflow', 'prompt'];

export const TYPE_BY_DIR = {
  core: 'core',
  intelligence: 'intelligence',
  disciplines: 'discipline',
  methodologies: 'methodology',
  styles: 'style',
  techniques: 'technique',
  motion: 'motion',
  workflows: 'workflow',
  'templates/prompts': 'prompt',
};

export const COSTS = ['none', 'low', 'medium', 'high'];

const COMMON_REQUIRED = ['id', 'type', 'title', 'summary', 'related'];

/**
 * Per-type rules.
 *  frontmatter: required keys beyond the common ones
 *  sections:    required H2 headings (matched case-insensitively, by prefix)
 *  minSection:  minimum characters of content under each required section
 *  minBody:     minimum characters for the whole body
 */
export const TYPE_RULES = {
  core: { frontmatter: [], sections: [], minSection: 0, minBody: 1200 },
  intelligence: { frontmatter: [], sections: [], minSection: 0, minBody: 1200 },
  discipline: {
    frontmatter: ['categories', 'tasks', 'keywords'],
    sections: ['Core principles', 'Application by context', 'Common mistakes', 'Verification'],
    minSection: 250,
    minBody: 3000,
  },
  methodology: {
    frontmatter: ['tasks', 'keywords'],
    sections: ['When to use', 'Process', 'Outputs', 'Verification'],
    minSection: 250,
    minBody: 3500,
  },
  style: {
    frontmatter: ['categories', 'avoid', 'intensity', 'keywords', 'cost', 'role', 'material', 'a11y_risk', 'conflicts'],
    sections: [
      'Visual characteristics',
      'Emotional effect',
      'Suitable contexts',
      'Unsuitable contexts',
      'Implementation',
      'Accessibility',
      'Performance',
      'Combinations',
      'Failure modes',
    ],
    minSection: 180,
    minBody: 3500,
  },
  technique: {
    frontmatter: ['categories', 'intensity', 'keywords', 'cost', 'role', 'material', 'a11y_risk', 'conflicts'],
    sections: ['When to use', 'Implementation', 'Accessibility', 'Performance', 'Failure modes'],
    minSection: 200,
    minBody: 2500,
  },
  motion: {
    frontmatter: ['categories', 'intensity', 'keywords', 'tasks'],
    sections: ['Core principles', 'Implementation', 'Accessibility', 'Verification'],
    minSection: 250,
    minBody: 3000,
  },
  workflow: {
    frontmatter: ['tasks', 'size'],
    sections: ['Activation', 'Steps', 'Outputs', 'Exit criteria'],
    minSection: 120,
    minBody: 1500,
  },
  prompt: {
    frontmatter: ['tasks', 'categories', 'parameters'],
    sections: ['Usage', 'Template'],
    minSection: 80,
    minBody: 1200,
  },
};

// Words that signal filler rather than design reasoning. A module may use a
// few in context (for example quoting an anti-pattern), but density is capped.
export const FILLER_TERMS = [
  'stunning',
  'sleek',
  'cutting-edge',
  'next-level',
  'world-class',
  'eye-catching',
  'visually appealing',
  'breathtaking',
  'jaw-dropping',
  'state-of-the-art',
  'game-changing',
  'wow factor',
];
export const MAX_FILLER = 3;

export const SUMMARY_MAX = 240;

// Combination facets (styles and techniques). See methodologies/technique-combination.
export const ROLES = ['surface', 'texture', 'material', 'image', 'structure', 'type', 'composition', 'motion', 'scene', 'rendering'];
export const MATERIALS = ['print', 'craft', 'photographic', 'digital-retro', 'optical-glass', 'metal-chrome', 'natural', 'technical', 'atmospheric', 'painterly'];
export const RISKS = ['low', 'medium', 'high'];

export { COMMON_REQUIRED };
