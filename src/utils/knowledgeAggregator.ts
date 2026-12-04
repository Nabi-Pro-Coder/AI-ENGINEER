import {
  ALL_LESSONS,
  CURRICULUM_PHASES,
  LESSON_MAP,
  PHASE_MAP,
  RESOURCE_LIBRARY,
} from '../data/curriculum';
import { ACADEMY_PROJECTS } from '../data/projects';
import { FUTURE_TECH_CATEGORY_MAP, FUTURE_TECH_MAP, FUTURE_TECHNOLOGIES } from '../data/futureTechnologies';
import { resolveUniverseTechnology } from '../data/universe/catalogIndex';
import { MATURITY_META_MAP, UNIVERSE_DOMAINS, UNIVERSE_DOMAIN_MAP } from '../data/universe/domains';
import { MaterialScope, UserNoteRecord } from '../types/academy';

export interface GroundedKnowledgeBundle {
  title: string;
  subtitle: string;
  scope: MaterialScope;
  phaseId?: string;
  moduleId?: string;
  lessonIds: string[];
  sourcesUsed: string[];
  rawMarkdownText: string;
}

export function buildGroundedKnowledgeBundle(
  scope: MaterialScope,
  targetId?: string,
  userNotes: UserNoteRecord[] = []
): GroundedKnowledgeBundle {
  const sourcesUsed: string[] = [];
  const mdParts: string[] = [];

  let title = 'AI Engineer Academy Study Material';
  let subtitle = 'Comprehensive Grounded Curriculum Synthesis';
  const lessonIdsSet = new Set<string>();

  if (scope === 'lesson' && targetId && LESSON_MAP[targetId]) {
    const l = LESSON_MAP[targetId];
    title = `Study Guide: ${l.title}`;
    subtitle = `Phase ${PHASE_MAP[l.phaseId]?.number || 1} · ${l.difficulty} · ${l.durationMinutes} min`;
    lessonIdsSet.add(l.id);
    sourcesUsed.push(`Lesson: ${l.id} (${l.title})`);

    mdParts.push(`# ${l.title}`);
    mdParts.push(`**Phase:** ${PHASE_MAP[l.phaseId]?.title || l.phaseId} | **Difficulty:** ${l.difficulty} | **Duration:** ${l.durationMinutes} min\n`);
    mdParts.push(`## Description\n${l.description}\n`);
    mdParts.push(`## Learning Objectives\n${l.objectives.map((o) => `- ${o}`).join('\n')}\n`);
    mdParts.push(`## Simple Intuition\n${l.simpleExplanation}\n`);
    mdParts.push(`## Real-Life Analogy\n${l.realLifeAnalogy}\n`);
    mdParts.push(`## Technical Explanation\n${l.technicalExplanation}\n`);

    if (l.codeExample) {
      mdParts.push(`## Code Example (${l.codeExample.language})\n\`\`\`${l.codeExample.language}\n${l.codeExample.code}\n\`\`\``);
      if (l.codeExample.lineByLine && l.codeExample.lineByLine.length > 0) {
        mdParts.push(`### Line-by-Line Breakdown\n${l.codeExample.lineByLine.map((c) => `- \`${c.lines}\`: ${c.explanation}`).join('\n')}`);
      }
      mdParts.push('');
    }

    if (l.vocabulary && l.vocabulary.length > 0) {
      mdParts.push(`## Vocabulary & Definitions\n${l.vocabulary.map((v) => `- **${v.term}**: ${v.definition}`).join('\n')}\n`);
    }

    if (l.examples && l.examples.length > 0) {
      mdParts.push(`## Examples\n${l.examples.map((ex) => `### ${ex.title}\n${ex.explanation}${ex.code ? `\n\`\`\`python\n${ex.code}\n\`\`\`` : ''}`).join('\n\n')}\n`);
    }

    if (l.commonMistakes && l.commonMistakes.length > 0) {
      mdParts.push(`## Common Mistakes & Pitfalls\n${l.commonMistakes.map((m) => `- **Mistake:** ${m.mistake}\n  - **Why:** ${m.why}\n  - **Fix:** ${m.fix}`).join('\n')}\n`);
    }

    mdParts.push(`## Summary & Important Points\n${l.summary}\n${l.importantPoints.map((p) => `- ${p}`).join('\n')}\n`);

    if (l.quiz && l.quiz.length > 0) {
      mdParts.push(`## Quiz Bank & Answers\n${l.quiz.map((q, idx) => `### Q${idx + 1}: ${q.question}\n${q.options.map((opt, oIdx) => `  ${oIdx === q.correctIndex ? '✅' : '•'} ${opt}`).join('\n')}\n- **Explanation:** ${q.explanation}`).join('\n\n')}\n`);
    }

    if (l.youtubeResources && l.youtubeResources.length > 0) {
      sourcesUsed.push(...l.youtubeResources.map((yt) => `YouTube: ${yt.title} (${yt.channel})`));
    }
  } else if (scope === 'module' && targetId) {
    let targetMod: { id: string; phaseId: string; title: string; description: string; lessonIds: string[] } | undefined;
    let parentPhaseTitle = '';
    for (const p of CURRICULUM_PHASES) {
      const found = p.modules.find((m) => m.id === targetId);
      if (found) {
        targetMod = found;
        parentPhaseTitle = p.title;
        break;
      }
    }

    if (targetMod) {
      title = `Module Study Material: ${targetMod.title}`;
      subtitle = `Phase: ${parentPhaseTitle}`;
      sourcesUsed.push(`Module: ${targetMod.id} (${targetMod.title})`);
      mdParts.push(`# Module: ${targetMod.title}`);
      mdParts.push(`**Phase:** ${parentPhaseTitle}\n\n## Description\n${targetMod.description}\n`);

      targetMod.lessonIds.forEach((lid) => {
        const l = LESSON_MAP[lid];
        if (!l) return;
        lessonIdsSet.add(l.id);
        sourcesUsed.push(`Lesson: ${l.id} (${l.title})`);
        mdParts.push(`---`);
        mdParts.push(`## Lesson: ${l.title}`);
        mdParts.push(`*Difficulty:* ${l.difficulty} | *Duration:* ${l.durationMinutes}m\n`);
        mdParts.push(l.simpleExplanation);
        mdParts.push(`\n**Key Takeaways:**\n${l.importantPoints.map((p) => `- ${p}`).join('\n')}\n`);
        if (l.codeExample) {
          mdParts.push(`\`\`\`${l.codeExample.language}\n${l.codeExample.code}\n\`\`\`\n`);
        }
      });
    }
  } else if (scope === 'phase' && targetId) {
    const p = PHASE_MAP[targetId] || CURRICULUM_PHASES[0];
    title = `Phase ${p.number} Study Compendium: ${p.title}`;
    subtitle = p.subtitle;
    sourcesUsed.push(`Phase: ${p.id} (${p.title})`);
    mdParts.push(`# Phase ${p.number}: ${p.title} — ${p.subtitle}`);
    mdParts.push(`${p.description}\n`);

    p.modules.forEach((mod) => {
      mdParts.push(`## Module: ${mod.title}`);
      mod.lessonIds.forEach((lid) => {
        const l = LESSON_MAP[lid];
        if (!l) return;
        lessonIdsSet.add(l.id);
        sourcesUsed.push(`Lesson: ${l.id} (${l.title})`);
        mdParts.push(`### ${l.title}`);
        mdParts.push(l.description);
        mdParts.push(`- **Summary:** ${l.summary}`);
        if (l.importantPoints.length > 0) {
          mdParts.push(`- **Key Points:** ${l.importantPoints.join(' | ')}`);
        }
      });
    });

    const proj = ACADEMY_PROJECTS.find((pr) => pr.phaseId === p.id);
    if (proj) {
      mdParts.push(`## Capstone Project: ${proj.title}`);
      mdParts.push(`**Goal:** ${proj.goal}`);
      mdParts.push(`**Requirements:**\n${proj.requirements.map((r) => `- ${r}`).join('\n')}`);
    }
  } else if (scope === 'topics' && targetId && FUTURE_TECH_MAP[targetId]) {
    const ft = FUTURE_TECH_MAP[targetId];
    const cat = FUTURE_TECH_CATEGORY_MAP[ft.categoryId];
    title = `Technology Guide: ${ft.title}`;
    subtitle = `${cat?.title || 'Future Tech'} · ${ft.learningPriority} Priority`;
    sourcesUsed.push(`Future Tech: ${ft.id} (${ft.title})`);

    mdParts.push(`# ${ft.title}`);
    mdParts.push(`**Category:** ${cat?.title} | **Radar Status:** ${ft.radarClassification} | **Reviewed:** ${ft.lastReviewed}\n`);
    mdParts.push(`## What It Is\n${ft.whatItIs}\n`);
    mdParts.push(`## Why It Matters\n${ft.whyItMatters}\n`);
    mdParts.push(`## How It Works\n${ft.howItWorks}\n`);
    mdParts.push(`## Architecture Flow\n${ft.architectureDiagram.flowSteps.join('\n')}\n`);
    mdParts.push(`## Terminology\n${ft.terminology.map((v) => `- **${v.term}**: ${v.definition}`).join('\n')}\n`);
    ft.lessons.forEach((fl) => {
      mdParts.push(`## ${fl.level} Lesson: ${fl.title}\n${fl.explanationMarkdown}\n`);
    });
    ft.codeExamples.forEach((ce) => {
      mdParts.push(`## Code Example: ${ce.title}\n\`\`\`${ce.language}\n${ce.code}\n\`\`\`\n${ce.explanation}\n`);
    });
    if (ft.assessment.length > 0) {
      mdParts.push(`## Self-Assessment Quiz\n${ft.assessment.map((q, idx) => `### Q${idx + 1}: ${q.question}\n${q.options.map((o, i) => `  ${i === q.correctIndex ? '✅' : '•'} ${o}`).join('\n')}\n- **Explanation:** ${q.explanation}`).join('\n\n')}\n`);
    }
  } else if (scope === 'topics' && targetId && resolveUniverseTechnology(targetId)) {
    const ut = resolveUniverseTechnology(targetId)!;
    const dom = UNIVERSE_DOMAIN_MAP[ut.domainId];
    const mat = MATURITY_META_MAP[ut.maturityLevel];
    title = `Technology Universe Guide: ${ut.title}`;
    subtitle = `${dom?.title || 'Technology Universe'} · ${mat?.label || ut.maturityLevel}`;
    sourcesUsed.push(`Technology Universe: ${ut.id} (${ut.title})`);

    mdParts.push(`# ${ut.title}`);
    mdParts.push(`**Domain:** ${dom?.title} | **Maturity:** ${mat?.label} | **Verified:** ${ut.lastVerified}\n`);
    mdParts.push(`## Simple Explanation\n${ut.simpleExplanation}\n`);
    mdParts.push(`## Technical Definition\n${ut.technicalDefinition}\n`);
    mdParts.push(`## Historical Evolution\n${ut.historyAndEvolution}\n`);
    mdParts.push(`## Why It Matters\n${ut.whyItMatters}\n`);
    mdParts.push(`## How It Works\n${ut.howItWorks}\n`);
    if (ut.architectureDiagram.flowSteps.length > 0) {
      mdParts.push(`## Architecture Flow\n${ut.architectureDiagram.flowSteps.join('\n')}\n`);
    }
    if (ut.importantComponents.length > 0) {
      mdParts.push(`## Core Components\n${ut.importantComponents.map((c) => `- **${c.name}** (${c.role}): ${c.detail}`).join('\n')}\n`);
    }
    ut.learningStages.forEach((stage, idx) => {
      mdParts.push(`## Stage ${idx + 1}: ${stage.stage} — ${stage.title}\n${stage.explanationMarkdown}\n`);
      if (stage.codeExample) {
        mdParts.push(`### Code Example (${stage.codeExample.language})\n\`\`\`${stage.codeExample.language}\n${stage.codeExample.code}\n\`\`\`\n${stage.codeExample.explanation}\n`);
      }
    });
    if (ut.assessment.length > 0) {
      mdParts.push(`## Self-Assessment Quiz\n${ut.assessment.map((q, idx) => `### Q${idx + 1}: ${q.question}\n${q.options.map((o, i) => `  ${i === q.correctIndex ? '✅' : '•'} ${o}`).join('\n')}\n- **Explanation:** ${q.explanation}`).join('\n\n')}\n`);
    }
  } else {
    // roadmap or all_content
    title = 'Complete AI Engineer & Technology Universe Masterplan';
    subtitle = 'Comprehensive Synthesis of All 8 AI Phases & 24 Technology Universe Domains';
    sourcesUsed.push('Entire AI Engineer Academy Curriculum Roadmap', '24-Domain Technology Universe');

    mdParts.push(`# AI Engineer Academy Master Study Material`);
    mdParts.push(`Comprehensive synthesis covering Python foundations, Machine Learning, Deep Learning, Transformers, RAG, Fine-Tuning, Agents, Production MLOps, and the 24-Domain Technology Universe.\n`);

    CURRICULUM_PHASES.forEach((p) => {
      mdParts.push(`# Phase ${p.number}: ${p.title}`);
      mdParts.push(`${p.description}\n`);
      p.modules.forEach((mod) => {
        mdParts.push(`## Module: ${mod.title}`);
        mod.lessonIds.forEach((lid) => {
          const l = LESSON_MAP[lid];
          if (!l) return;
          lessonIdsSet.add(l.id);
          mdParts.push(`### ${l.title} (${l.difficulty})`);
          mdParts.push(l.simpleExplanation);
        });
      });
    });

    if (scope === 'all_content') {
      mdParts.push(`# Technology Universe — 24 Domains Overview`);
      UNIVERSE_DOMAINS.forEach((dom) => {
        mdParts.push(`## ${dom.number}. ${dom.title}\n${dom.description}`);
      });
      mdParts.push(`# Future AI Technologies Deep Modules`);
      FUTURE_TECHNOLOGIES.forEach((ft) => {
        mdParts.push(`## ${ft.title} (${ft.radarClassification})\n${ft.whatItIs}`);
      });
    }
  }

  // Include relevant user notes if any match
  const relevantNotes = userNotes.filter(
    (n) => (n.lessonId && lessonIdsSet.has(n.lessonId)) || (n.phaseId && targetId && n.phaseId === targetId)
  );
  if (relevantNotes.length > 0) {
    sourcesUsed.push(`${relevantNotes.length} User Notes included`);
    mdParts.push(`\n# Student Notes & Reflections`);
    relevantNotes.forEach((n) => {
      sourcesUsed.push(`Note: ${n.title}`);
      mdParts.push(`## Note: ${n.title}`);
      mdParts.push(n.content);
    });
  }

  // Append explicit Grounding Notice
  mdParts.push(`\n---`);
  mdParts.push(`> **Grounding Notice:** This study material was dynamically compiled from official AI Engineer Academy curriculum modules, lesson definitions, code examples, quizzes, and saved user notes. External web links and external PDF files provide metadata only and are not scraped or re-hosted.`);

  return {
    title,
    subtitle,
    scope,
    phaseId: targetId,
    moduleId: scope === 'module' ? targetId : undefined,
    lessonIds: Array.from(lessonIdsSet),
    sourcesUsed: Array.from(new Set(sourcesUsed)),
    rawMarkdownText: mdParts.join('\n\n'),
  };
}

export function buildNotesMarkdownBundle(notes: UserNoteRecord[]): GroundedKnowledgeBundle {
  const sourcesUsed = notes.map((n) => `Note: ${n.title}`);
  const mdParts = [
    `# Student Notes & Study Collection`,
    `Compiled from ${notes.length} personal notes and AI explanations.\n`,
    ...notes.map((n) => `## ${n.title}\n*Source:* ${n.sourceType.replace('_', ' ')} ${n.tags && n.tags.length ? `| Tags: ${n.tags.join(', ')}` : ''}\n\n${n.content}`),
    `\n---\n> **Grounding Notice:** Compiled exclusively from user-saved notes.`,
  ];
  return {
    title: 'Personal Study Notes Compilation',
    subtitle: `${notes.length} notes compiled`,
    scope: 'all_content',
    lessonIds: notes.map((n) => n.lessonId).filter((id): id is string => Boolean(id)),
    sourcesUsed,
    rawMarkdownText: mdParts.join('\n\n'),
  };
}
