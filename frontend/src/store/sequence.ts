import { defineStore } from 'pinia';
import { ref, computed, type ComputedRef } from 'vue';
import type { Sequence, AlignmentResult, GCContent, PhyloNode, SequenceOverview } from '../types';
import {
  needlemanWunsch,
  smithWaterman,
  calculateGCContent,
  calculateDistanceMatrix,
  buildNJTree,
  MOCK_SEQUENCES,
  parseBulkSequences,
  calculateSequenceOverview
} from '../utils/alignment';

export const useSequenceStore = defineStore('sequence', () => {
  const sequences = ref<Sequence[]>([]);
  const alignmentResult = ref<AlignmentResult | null>(null);
  const currentAlgorithm = ref<'nw' | 'sw'>('nw');
  const gcData = ref<GCContent[]>([]);
  const phyloTree = ref<PhyloNode | null>(null);
  const selectedSeq1 = ref<string>('');
  const selectedSeq2 = ref<string>('');

  const alignmentIdentity = computed(() => {
    return alignmentResult.value ? alignmentResult.value.identity : 0;
  });

  const alignmentScore = computed(() => {
    return alignmentResult.value ? alignmentResult.value.score : 0;
  });

  const overview: ComputedRef<SequenceOverview> = computed(() => {
    return calculateSequenceOverview(sequences.value);
  });

  function addSequence(id: string, name: string, data: string, source: string = 'manual') {
    const cleanData = data.toUpperCase().replace(/[^ACGT]/g, '');
    sequences.value.push({
      id,
      name,
      data: cleanData,
      length: cleanData.length,
      source
    });
  }

  function bulkImportSequences(text: string, defaultSource: string = 'manual'): number {
    const parsed = parseBulkSequences(text, defaultSource);
    for (const p of parsed) {
      const id = 'seq-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
      addSequence(id, p.name, p.data, p.source || defaultSource);
    }
    return parsed.length;
  }

  function removeSequence(id: string) {
    sequences.value = sequences.value.filter(s => s.id !== id);
  }

  function runAlignment(seq1Id: string, seq2Id: string, algorithm: 'nw' | 'sw') {
    const s1 = sequences.value.find(s => s.id === seq1Id);
    const s2 = sequences.value.find(s => s.id === seq2Id);

    if (!s1 || !s2) return;

    currentAlgorithm.value = algorithm;

    if (algorithm === 'nw') {
      alignmentResult.value = needlemanWunsch(s1.data, s2.data);
    } else {
      alignmentResult.value = smithWaterman(s1.data, s2.data);
    }
  }

  function loadMockSequences() {
    sequences.value = [];
    for (const mock of MOCK_SEQUENCES) {
      addSequence(mock.id, mock.name, mock.data, mock.source);
    }
    selectedSeq1.value = MOCK_SEQUENCES[0].id;
    selectedSeq2.value = MOCK_SEQUENCES[1].id;
  }

  function buildTree() {
    if (sequences.value.length < 2) return;

    const seqData = sequences.value.map(s => ({ name: s.name, data: s.data }));
    const distMatrix = calculateDistanceMatrix(seqData);
    const names = sequences.value.map(s => s.name);
    phyloTree.value = buildNJTree(distMatrix, names);
  }

  function analyzeGC(seqId: string, windowSize: number) {
    const seq = sequences.value.find(s => s.id === seqId);
    if (!seq) return;
    gcData.value = calculateGCContent(seq.data, windowSize);
  }

  return {
    sequences,
    alignmentResult,
    currentAlgorithm,
    gcData,
    phyloTree,
    selectedSeq1,
    selectedSeq2,
    alignmentIdentity,
    alignmentScore,
    overview,
    addSequence,
    removeSequence,
    runAlignment,
    loadMockSequences,
    buildTree,
    analyzeGC,
    bulkImportSequences
  };
});
