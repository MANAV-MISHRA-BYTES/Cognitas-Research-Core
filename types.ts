export interface MetaAnalysis {
  title: string;
  authors: string[];
  publication_date: string;
  paper_type: string;
  impact_tier: string;
}

export interface ExecutiveBrief {
  tl_dr: string;
  core_problem_solved: string;
  real_world_application: string;
}

export interface StatisticalIntegrity {
  sample_size_n: string | null;
  p_values_reported: boolean;
  red_flags: string[];
}

export interface MLSpecifics {
  architecture: string;
  compute_cost: string;
  dataset_bias_risk: 'High' | 'Medium' | 'Low';
}

export interface ForensicAudit {
  methodology_rating: number; // 0-10
  methodology_critique: string;
  statistical_integrity: StatisticalIntegrity;
  ml_specifics: MLSpecifics;
}

export interface ConceptNode {
  source: string;
  target: string;
  relation: string;
}

export interface KeyComparisons {
  proposed_method: string;
  baseline_method: string;
  improvement_metric: string;
}

export interface VisualDataPoints {
  concept_map: ConceptNode[];
  confidence_arc: number[];
  key_comparisons: KeyComparisons;
}

export interface FinalVerdict {
  decision: 'ACCEPT' | 'REVISE' | 'REJECT';
  confidence_score: number; // 0-100
  missing_elements_for_replication: string[];
}

export interface CognitasResponse {
  meta_analysis: MetaAnalysis;
  executive_brief: ExecutiveBrief;
  forensic_audit: ForensicAudit;
  visual_data_points: VisualDataPoints;
  final_verdict: FinalVerdict;
}
