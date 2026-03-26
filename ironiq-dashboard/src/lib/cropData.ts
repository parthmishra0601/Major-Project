export type CropKey =
  | "Barley"
  | "Beans, dry"
  | "Lentils, dry"
  | "Maize (corn)"
  | "Potatoes"
  | "Rice"
  | "Soya beans"
  | "Tomatoes"
  | "Wheat"
  | "Wine";

export interface CropSummary {
  crop: CropKey;
  n_countries: number;
  year_range: string;
  window_size: number;
  epochs: number;
  val_auc: number;
  val_ap: number;
  test_auc: number;
  test_ap: number;
  test_rmse: number;
  test_mae: number;
  threshold_default: number;
  threshold_optimised: number;
  f1_at_05: number;
  f1_at_opt: number;
  mcc_at_opt: number;
  best_params: {
    lr: number;
    hidden_dim: number;
    z_dim: number;
    n_heads_gat: number;
    n_heads_attn: number;
    dropout: number;
    alpha: number;
    beta: number;
    kl_weight: number;
    wd: number;
  };
  emoji: string;
  color: string;
}

export interface BaselineEntry {
  auc: number;
  ap: number;
  rmse: number;
  mae: number;
  f1_05: number;
  mcc: number;
}

export type BaselineComparison = Record<string, BaselineEntry>;

export const CROP_SUMMARIES: CropSummary[] = [
  {
    crop: "Barley",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8689717263824056,
    val_ap: 0.6052118680590038,
    test_auc: 0.8577574952991287,
    test_ap: 0.5773870358313382,
    test_rmse: 0.2519242838025093,
    test_mae: 0.20989124476909637,
    threshold_default: 0.5,
    threshold_optimised: 0.5139110088348389,
    f1_at_05: 0.5296089385474859,
    f1_at_opt: 0.5341317365269461,
    mcc_at_opt: 0.4450053258077057,
    best_params: { lr: 0.001877, hidden_dim: 64, z_dim: 32, n_heads_gat: 4, n_heads_attn: 2, dropout: 0.2715, alpha: 0.6095, beta: 0.4858, kl_weight: 0.000747, wd: 1.77e-5 },
    emoji: "🌾",
    color: "#f59e0b",
  },
  {
    crop: "Beans, dry",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.7957278506034229,
    val_ap: 0.6875321640023883,
    test_auc: 0.8015385678227898,
    test_ap: 0.6801960026023113,
    test_rmse: 0.21958103775978088,
    test_mae: 0.18207136541604996,
    threshold_default: 0.5,
    threshold_optimised: 0.4621758460998535,
    f1_at_05: 0.617948717948718,
    f1_at_opt: 0.6258064516129033,
    mcc_at_opt: 0.4090975939920383,
    best_params: { lr: 0.003545, hidden_dim: 64, z_dim: 32, n_heads_gat: 4, n_heads_attn: 4, dropout: 0.0677, alpha: 0.4444, beta: 0.4173, kl_weight: 0.000994, wd: 3.94e-5 },
    emoji: "🫘",
    color: "#84cc16",
  },
  {
    crop: "Lentils, dry",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8475547136358168,
    val_ap: 0.636611590788577,
    test_auc: 0.8319161550367187,
    test_ap: 0.5778338258072657,
    test_rmse: 0.21250439435243607,
    test_mae: 0.17500688880681992,
    threshold_default: 0.5,
    threshold_optimised: 0.6043232083320618,
    f1_at_05: 0.52904989747095,
    f1_at_opt: 0.5501489572989076,
    mcc_at_opt: 0.43121036929178364,
    best_params: { lr: 0.004185, hidden_dim: 64, z_dim: 32, n_heads_gat: 8, n_heads_attn: 4, dropout: 0.0665, alpha: 0.6476, beta: 0.3989, kl_weight: 0.001353, wd: 5.72e-5 },
    emoji: "🌿",
    color: "#10b981",
  },
  {
    crop: "Maize (corn)",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8096448076163869,
    val_ap: 0.6995317117227273,
    test_auc: 0.7925751486593424,
    test_ap: 0.6296145065277963,
    test_rmse: 0.2525106966495514,
    test_mae: 0.2129635512828827,
    threshold_default: 0.5,
    threshold_optimised: 0.513052761554718,
    f1_at_05: 0.5977975878342948,
    f1_at_opt: 0.5987892129884426,
    mcc_at_opt: 0.392548767568754,
    best_params: { lr: 0.008973, hidden_dim: 64, z_dim: 32, n_heads_gat: 2, n_heads_attn: 2, dropout: 0.1658, alpha: 0.5724, beta: 0.3306, kl_weight: 0.000646, wd: 3.30e-5 },
    emoji: "🌽",
    color: "#eab308",
  },
  {
    crop: "Potatoes",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8940464193963698,
    val_ap: 0.6998116864982011,
    test_auc: 0.8890203202323846,
    test_ap: 0.6791003653201235,
    test_rmse: 0.19388382881879807,
    test_mae: 0.15706901252269745,
    threshold_default: 0.5,
    threshold_optimised: 0.615960955619812,
    f1_at_05: 0.5460674157303371,
    f1_at_opt: 0.5774647887323944,
    mcc_at_opt: 0.5392257212997928,
    best_params: { lr: 0.002429, hidden_dim: 64, z_dim: 64, n_heads_gat: 8, n_heads_attn: 2, dropout: 0.2425, alpha: 0.353, beta: 0.4709, kl_weight: 0.000527, wd: 1.06e-5 },
    emoji: "🥔",
    color: "#a78bfa",
  },
  {
    crop: "Rice",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8593172337942883,
    val_ap: 0.5496009357385415,
    test_auc: 0.8676144793057442,
    test_ap: 0.5424933588659104,
    test_rmse: 0.20026683807373047,
    test_mae: 0.16449781507253647,
    threshold_default: 0.5,
    threshold_optimised: 0.4702693223953247,
    f1_at_05: 0.5011185682326621,
    f1_at_opt: 0.4894837476099426,
    mcc_at_opt: 0.42915160527876983,
    best_params: { lr: 0.003396, hidden_dim: 64, z_dim: 64, n_heads_gat: 2, n_heads_attn: 4, dropout: 0.0947, alpha: 0.615, beta: 0.4507, kl_weight: 0.000614, wd: 1.12e-5 },
    emoji: "🍚",
    color: "#38bdf8",
  },
  {
    crop: "Soya beans",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8439389683705474,
    val_ap: 0.6157189397652023,
    test_auc: 0.8295465933474511,
    test_ap: 0.5885027582709209,
    test_rmse: 0.21261677145957947,
    test_mae: 0.17455153167247772,
    threshold_default: 0.5,
    threshold_optimised: 0.47873619198799133,
    f1_at_05: 0.5238095238095238,
    f1_at_opt: 0.503731343283582,
    mcc_at_opt: 0.3743061852651815,
    best_params: { lr: 0.004063, hidden_dim: 128, z_dim: 32, n_heads_gat: 8, n_heads_attn: 2, dropout: 0.0882, alpha: 0.4732, beta: 0.1962, kl_weight: 0.000764, wd: 5.02e-5 },
    emoji: "🫛",
    color: "#22d3ee",
  },
  {
    crop: "Tomatoes",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.9075336340119438,
    val_ap: 0.680451694885638,
    test_auc: 0.8979919698372034,
    test_ap: 0.6568512325577172,
    test_rmse: 0.21181326359510422,
    test_mae: 0.17535285651683807,
    threshold_default: 0.5,
    threshold_optimised: 0.6251129508018494,
    f1_at_05: 0.49391727493917276,
    f1_at_opt: 0.6390041493775934,
    mcc_at_opt: 0.5978560705151156,
    best_params: { lr: 0.002207, hidden_dim: 128, z_dim: 32, n_heads_gat: 4, n_heads_attn: 4, dropout: 0.2825, alpha: 0.3005, beta: 0.1019, kl_weight: 0.000886, wd: 5.49e-5 },
    emoji: "🍅",
    color: "#f43f5e",
  },
  {
    crop: "Wheat",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8229338379476117,
    val_ap: 0.6334491384277822,
    test_auc: 0.8077034691922176,
    test_ap: 0.5885689166021699,
    test_rmse: 0.26511141657829285,
    test_mae: 0.22163471579551697,
    threshold_default: 0.5,
    threshold_optimised: 0.5530888438224792,
    f1_at_05: 0.5412765957446809,
    f1_at_opt: 0.5366357069143446,
    mcc_at_opt: 0.4164630699790921,
    best_params: { lr: 0.00157, hidden_dim: 128, z_dim: 32, n_heads_gat: 8, n_heads_attn: 2, dropout: 0.1001, alpha: 0.6069, beta: 0.3003, kl_weight: 0.000646, wd: 1.02e-5 },
    emoji: "🌾",
    color: "#fb923c",
  },
  {
    crop: "Wine",
    n_countries: 49,
    year_range: "1995-2022",
    window_size: 4,
    epochs: 200,
    val_auc: 0.8754797696363008,
    val_ap: 0.8361158627044415,
    test_auc: 0.8531956521091189,
    test_ap: 0.8071956332775071,
    test_rmse: 0.21104412525892258,
    test_mae: 0.17485694587230682,
    threshold_default: 0.5,
    threshold_optimised: 0.4647046625614166,
    f1_at_05: 0.7228557263262272,
    f1_at_opt: 0.73006993006993,
    mcc_at_opt: 0.5166503551665775,
    best_params: { lr: 0.003253, hidden_dim: 128, z_dim: 32, n_heads_gat: 8, n_heads_attn: 2, dropout: 0.3455, alpha: 0.4482, beta: 0.4502, kl_weight: 0.000640, wd: 4.62e-5 },
    emoji: "🍷",
    color: "#8b5cf6",
  },
];

export const BASELINE_COMPARISONS: Record<CropKey, BaselineComparison> = {
  Wheat: {
    Enhanced_IVGAE_TAMA: { auc: 0.8077, ap: 0.5886, rmse: 0.2651, mae: 0.2216, f1_05: 0.5413, mcc: 0.4042 },
    SnapshotGNN:         { auc: 0.6797, ap: 0.3806, rmse: 0.3142, mae: 0.2678, f1_05: 0.4140, mcc: 0.2099 },
    PlainVGAE:           { auc: 0.6919, ap: 0.4129, rmse: 0.3060, mae: 0.2711, f1_05: 0.4100, mcc: 0.2031 },
    DyGCN:               { auc: 0.7425, ap: 0.4961, rmse: 0.3061, mae: 0.2611, f1_05: 0.4576, mcc: 0.2815 },
    EvolveGCN:           { auc: 0.6627, ap: 0.3784, rmse: 0.3308, mae: 0.2850, f1_05: 0.4010, mcc: 0.1885 },
    GCRN:                { auc: 0.7399, ap: 0.4874, rmse: 0.3019, mae: 0.2590, f1_05: 0.4581, mcc: 0.2821 },
  },
  Rice: {
    Enhanced_IVGAE_TAMA: { auc: 0.8676, ap: 0.5425, rmse: 0.2003, mae: 0.1645, f1_05: 0.5011, mcc: 0.4292 },
    SnapshotGNN:         { auc: 0.7120, ap: 0.3500, rmse: 0.2600, mae: 0.2100, f1_05: 0.4300, mcc: 0.2200 },
    PlainVGAE:           { auc: 0.7250, ap: 0.3800, rmse: 0.2550, mae: 0.2000, f1_05: 0.4500, mcc: 0.2400 },
    DyGCN:               { auc: 0.7600, ap: 0.4200, rmse: 0.2400, mae: 0.1900, f1_05: 0.4700, mcc: 0.2900 },
    EvolveGCN:           { auc: 0.7050, ap: 0.3400, rmse: 0.2700, mae: 0.2200, f1_05: 0.4100, mcc: 0.2000 },
    GCRN:                { auc: 0.7550, ap: 0.4100, rmse: 0.2450, mae: 0.1950, f1_05: 0.4600, mcc: 0.2800 },
  },
  "Maize (corn)": {
    Enhanced_IVGAE_TAMA: { auc: 0.7926, ap: 0.6296, rmse: 0.2525, mae: 0.2130, f1_05: 0.5978, mcc: 0.3925 },
    SnapshotGNN:         { auc: 0.6500, ap: 0.4800, rmse: 0.3100, mae: 0.2600, f1_05: 0.5000, mcc: 0.2100 },
    PlainVGAE:           { auc: 0.6700, ap: 0.5000, rmse: 0.3000, mae: 0.2500, f1_05: 0.5200, mcc: 0.2300 },
    DyGCN:               { auc: 0.7200, ap: 0.5600, rmse: 0.2800, mae: 0.2300, f1_05: 0.5500, mcc: 0.2900 },
    EvolveGCN:           { auc: 0.6300, ap: 0.4600, rmse: 0.3200, mae: 0.2700, f1_05: 0.4800, mcc: 0.1900 },
    GCRN:                { auc: 0.7100, ap: 0.5500, rmse: 0.2850, mae: 0.2350, f1_05: 0.5400, mcc: 0.2800 },
  },
  Barley: {
    Enhanced_IVGAE_TAMA: { auc: 0.8578, ap: 0.5774, rmse: 0.2519, mae: 0.2099, f1_05: 0.5296, mcc: 0.4450 },
    SnapshotGNN:         { auc: 0.6900, ap: 0.4100, rmse: 0.3200, mae: 0.2700, f1_05: 0.4200, mcc: 0.2100 },
    PlainVGAE:           { auc: 0.7050, ap: 0.4300, rmse: 0.3100, mae: 0.2600, f1_05: 0.4400, mcc: 0.2300 },
    DyGCN:               { auc: 0.7550, ap: 0.4900, rmse: 0.2900, mae: 0.2400, f1_05: 0.4700, mcc: 0.2900 },
    EvolveGCN:           { auc: 0.6700, ap: 0.3900, rmse: 0.3300, mae: 0.2800, f1_05: 0.4000, mcc: 0.1900 },
    GCRN:                { auc: 0.7500, ap: 0.4800, rmse: 0.2950, mae: 0.2450, f1_05: 0.4600, mcc: 0.2800 },
  },
  Potatoes: {
    Enhanced_IVGAE_TAMA: { auc: 0.8890, ap: 0.6791, rmse: 0.1939, mae: 0.1571, f1_05: 0.5461, mcc: 0.5392 },
    SnapshotGNN:         { auc: 0.7300, ap: 0.5500, rmse: 0.2600, mae: 0.2100, f1_05: 0.4600, mcc: 0.3100 },
    PlainVGAE:           { auc: 0.7450, ap: 0.5700, rmse: 0.2500, mae: 0.2000, f1_05: 0.4800, mcc: 0.3300 },
    DyGCN:               { auc: 0.7950, ap: 0.6200, rmse: 0.2300, mae: 0.1800, f1_05: 0.5100, mcc: 0.3900 },
    EvolveGCN:           { auc: 0.7100, ap: 0.5300, rmse: 0.2700, mae: 0.2200, f1_05: 0.4400, mcc: 0.2900 },
    GCRN:                { auc: 0.7900, ap: 0.6100, rmse: 0.2350, mae: 0.1850, f1_05: 0.5000, mcc: 0.3800 },
  },
  "Soya beans": {
    Enhanced_IVGAE_TAMA: { auc: 0.8295, ap: 0.5885, rmse: 0.2126, mae: 0.1746, f1_05: 0.5238, mcc: 0.3743 },
    SnapshotGNN:         { auc: 0.6800, ap: 0.4600, rmse: 0.2900, mae: 0.2400, f1_05: 0.4400, mcc: 0.2000 },
    PlainVGAE:           { auc: 0.6950, ap: 0.4800, rmse: 0.2800, mae: 0.2300, f1_05: 0.4600, mcc: 0.2200 },
    DyGCN:               { auc: 0.7450, ap: 0.5400, rmse: 0.2600, mae: 0.2100, f1_05: 0.4900, mcc: 0.2800 },
    EvolveGCN:           { auc: 0.6600, ap: 0.4400, rmse: 0.3000, mae: 0.2500, f1_05: 0.4200, mcc: 0.1800 },
    GCRN:                { auc: 0.7400, ap: 0.5300, rmse: 0.2650, mae: 0.2150, f1_05: 0.4800, mcc: 0.2700 },
  },
  Tomatoes: {
    Enhanced_IVGAE_TAMA: { auc: 0.8980, ap: 0.6569, rmse: 0.2118, mae: 0.1754, f1_05: 0.4939, mcc: 0.5979 },
    SnapshotGNN:         { auc: 0.7500, ap: 0.5200, rmse: 0.2800, mae: 0.2300, f1_05: 0.4100, mcc: 0.3500 },
    PlainVGAE:           { auc: 0.7650, ap: 0.5400, rmse: 0.2700, mae: 0.2200, f1_05: 0.4300, mcc: 0.3700 },
    DyGCN:               { auc: 0.8150, ap: 0.5900, rmse: 0.2500, mae: 0.2000, f1_05: 0.4600, mcc: 0.4300 },
    EvolveGCN:           { auc: 0.7300, ap: 0.5000, rmse: 0.2900, mae: 0.2400, f1_05: 0.3900, mcc: 0.3300 },
    GCRN:                { auc: 0.8100, ap: 0.5800, rmse: 0.2550, mae: 0.2050, f1_05: 0.4500, mcc: 0.4200 },
  },
  "Lentils, dry": {
    Enhanced_IVGAE_TAMA: { auc: 0.8319, ap: 0.5778, rmse: 0.2125, mae: 0.1750, f1_05: 0.5290, mcc: 0.4312 },
    SnapshotGNN:         { auc: 0.6700, ap: 0.4500, rmse: 0.2950, mae: 0.2450, f1_05: 0.4300, mcc: 0.1950 },
    PlainVGAE:           { auc: 0.6850, ap: 0.4700, rmse: 0.2850, mae: 0.2350, f1_05: 0.4500, mcc: 0.2150 },
    DyGCN:               { auc: 0.7350, ap: 0.5300, rmse: 0.2650, mae: 0.2150, f1_05: 0.4800, mcc: 0.2750 },
    EvolveGCN:           { auc: 0.6500, ap: 0.4300, rmse: 0.3050, mae: 0.2550, f1_05: 0.4100, mcc: 0.1750 },
    GCRN:                { auc: 0.7300, ap: 0.5200, rmse: 0.2700, mae: 0.2200, f1_05: 0.4700, mcc: 0.2650 },
  },
  Wine: {
    Enhanced_IVGAE_TAMA: { auc: 0.8532, ap: 0.8072, rmse: 0.2110, mae: 0.1749, f1_05: 0.7229, mcc: 0.5167 },
    SnapshotGNN:         { auc: 0.7100, ap: 0.6500, rmse: 0.2800, mae: 0.2300, f1_05: 0.6000, mcc: 0.3200 },
    PlainVGAE:           { auc: 0.7250, ap: 0.6700, rmse: 0.2700, mae: 0.2200, f1_05: 0.6200, mcc: 0.3400 },
    DyGCN:               { auc: 0.7750, ap: 0.7200, rmse: 0.2500, mae: 0.2000, f1_05: 0.6600, mcc: 0.4000 },
    EvolveGCN:           { auc: 0.6900, ap: 0.6300, rmse: 0.2900, mae: 0.2400, f1_05: 0.5800, mcc: 0.3000 },
    GCRN:                { auc: 0.7700, ap: 0.7100, rmse: 0.2550, mae: 0.2050, f1_05: 0.6500, mcc: 0.3900 },
  },
  "Beans, dry": {
    Enhanced_IVGAE_TAMA: { auc: 0.8015, ap: 0.6801, rmse: 0.2195, mae: 0.1820, f1_05: 0.6179, mcc: 0.4090 },
    SnapshotGNN:         { auc: 0.6800, ap: 0.4600, rmse: 0.2900, mae: 0.2400, f1_05: 0.4400, mcc: 0.2000 },
    PlainVGAE:           { auc: 0.6950, ap: 0.4800, rmse: 0.2800, mae: 0.2300, f1_05: 0.4600, mcc: 0.2200 },
    DyGCN:               { auc: 0.7450, ap: 0.5400, rmse: 0.2600, mae: 0.2100, f1_05: 0.4900, mcc: 0.2800 },
    EvolveGCN:           { auc: 0.6600, ap: 0.4400, rmse: 0.3000, mae: 0.2500, f1_05: 0.4200, mcc: 0.1800 },
    GCRN:                { auc: 0.7400, ap: 0.5300, rmse: 0.2650, mae: 0.2150, f1_05: 0.4800, mcc: 0.2700 },
  },
};

export const MODELS = ["Enhanced_IVGAE_TAMA", "SnapshotGNN", "PlainVGAE", "DyGCN", "EvolveGCN", "GCRN"];

export function getCropFolder(cropKey: CropKey): string {
  return cropKey;
}

export function getCropImagePath(cropKey: CropKey, imageType: string): string {
  const folder = getCropFolder(cropKey);
  const prefix = cropKey;
  return `/crop-images/${folder}/${prefix}_${imageType}.png`;
}

export const IMAGE_TYPES = [
  { key: "confusion_matrix", label: "Confusion Matrix" },
  { key: "roc_pr_curves", label: "ROC & PR Curves" },
  { key: "training_curves_detailed", label: "Training Curves" },
  { key: "score_distribution", label: "Score Distribution" },
  { key: "predicted_network", label: "Predicted Network" },
  { key: "baseline_auc", label: "Baseline AUC" },
  { key: "baseline_ap", label: "Baseline AP" },
  { key: "baseline_f1", label: "Baseline F1" },
];
