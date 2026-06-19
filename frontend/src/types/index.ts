export interface Sequence {
  id: string;
  name: string;
  data: string;
  length: number;
  source: string;
}

export interface BaseComposition {
  A: number;
  C: number;
  G: number;
  T: number;
}

export interface ParsedSequence {
  name: string;
  data: string;
  source?: string;
}

export interface SequenceOverview {
  totalCount: number;
  totalLength: number;
  averageLength: number;
  minLength: number;
  maxLength: number;
  baseComposition: BaseComposition;
  gcContent: number;
  sourceDistribution: Record<string, number>;
  lengthDistribution: { range: string; count: number }[];
}

export interface AlignmentResult {
  seq1: string;
  seq2: string;
  aligned1: string;  // with gaps '-'
  aligned2: string;
  score: number;
  identity: number;  // percentage
  gaps: number;
  algorithm: string;
}

export interface PhyloNode {
  name: string;
  branchLength: number;
  children: PhyloNode[];
  x?: number;
  y?: number;
}

export interface GCContent {
  window: number;
  position: number;
  gc: number;
}
