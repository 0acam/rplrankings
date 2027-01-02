/* ==========================================================================
   HOW TO ADD NEW RANKINGS
   Add one line at the END of the list, then save. The newest one opens first,
   and the climbs, falls and rank history work themselves out.

   Teams:    R("S16 W3", "1/2/27", "ten team codes, best first", "ten records")
             The records are optional.
   Players:  { l:"S16 W3", d:"1/2/27", t:["best","second", ...], r:["stats of the best", ...] }
             The stats (r) are optional.
   ========================================================================== */
const R = (l, d, s, r) => ({ l, d, t: s.split(' '), r: r && r.split(' ') });

export const TEAM_RANKINGS = [
R("S2 Final","9/27/25","CHI GSW UTA BKN LAL LAC DEN MIN TOR BOS"),
R("S3 Final","10/15/25","CLE DAL TOR BOS GSW HOU OKC CHA DEN LAL"),
R("S4 Pre","10/20/25","HOU DEN NYK BOS SAS BKN CLE GSW LAL OKC"),
R("S4 W1","10/23/25","GSW DAL BOS HOU SAS NYK CLE POR IND DEN"),
R("S4 W3","11/1/25","HOU PHI SAS BOS CLE LAL OKC GSW NYK ATL"),
R("S4 W4","11/6/25","HOU BOS SAS OKC IND NYK CHA GSW CLE MIN"),
R("S5 Pre","11/17/25","DEN UTA DAL BKN MIA BOS GSW LAL HOU CHI"),
R("S5 W2","11/29/25","LAL IND SAS MIL BKN BOS DEN LAC GSW DAL"),
R("S5 W3","12/6/25","LAL IND SAS BKN MIL BOS LAC GSW NOP NYK"),
R("S6 W1","12/22/25","MIN BOS LAC DEN LAL CLE DAL OKC BKN IND"),
R("S7 W3","1/21/26","PHI DAL PHX WAS HOU TOR ORL LAC LAL GSW"),
R("S8 Final","3/7/26","DEN OKC NYK BOS ATL CHI DAL ORL HOU PHI"),
R("S9 W1","3/22/26","NYK NOP CHA SAS HOU MIA CLE MIL CHI POR"),
R("S9 W2","3/30/26","NYK MIA CHA HOU SAS DEN DAL GSW CHI MIL"),
R("S10 W1","5/29/26","BOS SAS DEN LAC PHX ATL CHA MIA PHI LAL","7-0 3-0 3-1 5-2 4-3 4-1 2-0 1-0 1-0 1-1"),
R("S11 W2","6/7/26","SAS NYK CHA IND BOS LAC PHI PHX DEN LAL","7-0 9-1 13-2 6-1 7-6 10-5 10-3 11-6 16-10 9-6"),
R("S11 W3","6/11/26","SAS NYK IND PHI CHA GSW LAC PHX DEN MIN","7-0 12-1 6-1 14-3 13-3 14-7 10-5 11-8 18-12 13-11"),
R("S12 W1","7/8/26","HOU SAS CLE ATL TOR POR LAL LAC CHI NYK"),
R("S13 Final","8/22/26","GSW HOU WAS NYK PHI SAS BOS CHA MIN IND"),
R("S14 W1","10/10/26","SAS UTA NOP NYK WAS MIA DEN CLE PHI POR"),
R("S14 W2","10/16/26","SAS NYK NOP WAS UTA DEN MIA PHI DET CLE"),
R("S14 W3","10/22/26","SAS PHI NOP UTA DEN NYK CLE MIN WAS DET","13-1 14-8 4-1 7-4 6-4 6-4 6-4 8-6 8-7 2-2"),
R("S15 W1","11/9/26","WAS SAS CLE MIN DEN MIA NYK PHI OKC HOU","5-1 2-1 3-1 1-0 1-0 2-1 1-1 1-1 1-2 1-3"),
R("S15 W2","11/13/26","SAS WAS DEN MIN MIA CLE LAL NYK PHI OKC","7-1 5-1 1-0 2-1 4-4 3-3 1-1 1-1 1-2 1-2"),
R("S16 W1","12/20/26","LAL CHA GSW PHI MEM SAS DET ORL OKC BOS","8-2 4-0 7-3 3-0 3-0 7-4 2-0 3-1 5-3 2-1"),
R("S16 W2","12/26/26","CHA SAS GSW LAL MIN MIL POR CLE BKN DET","9-1 15-5 11-6 10-5 9-6 5-3 6-4 4-3 4-3 4-3"),
R("S16 W3","1/2/27","SAS CHA ATL BOS GSW MIN LAL ORL BKN WAS","15-5 10-2 12-8 13-10 14-8 10-7 11-7 9-6 7-4 9-7")
];

export const PLAYER_RANKINGS = [
{l:"S2 Final",d:"9/27/25",t:["North","Drake","Cammm","Mari","ZPud"]},
{l:"S3 Final",d:"10/15/25",t:["Drake","Camm","Counted","Tom","Mari","Mack","Chris","Gray","Cal","Durkio"]},
{l:"S14 W2",d:"10/18/26",t:["LeBewwy","SmooveRelays","whatare_udoing24","loqlens","SeveraIReminders","Terrelthelegend","PureIogicaI","VVITH0UTL0VE","Defencse","o6il"],r:["5 GP · 61 PPG · 6.4 APG · 4.6 RPG · 5.8 SPG · 86% FG", "9 GP · 55.3 PPG · 7.6 APG · 2 RPG · 4.2 SPG · 84.6% FG", "3 GP · 52 PPG · 7 APG · 3 RPG · 3 SPG · 94% FG", "10 GP · 47.5 PPG · 9.4 APG · 88.4% FG", "5 GP · 46.8 PPG · 5.6 APG · 85.3% FG", "3 GP · 44.7 PPG · 3.7 APG · 80.3% FG", "4 GP · 37.5 PPG · 7 APG · 78% FG", "5 GP · 23.8 PPG · 11.8 APG · 82.7% FG", "2 GP · 36 PPG · 4.5 APG · 78.4% FG", "4 GP · 22 PPG · 18 APG · 75% FG"]},
{l:"S14 W3",d:"10/22/26",t:["LeBewwy","SmooveRelays","SeveraIReminders","whatare_udoing24","PureIogicaI","Defencse","minis","1TickingBomb","PatrickMahomesI5QB","o6il"],r:["5 GP · 77 OVR · 61 PPG · 5.8 SPG · 3.2 BPG","9 GP · 64.6 OVR · 55.3 PPG · 4.2 SPG","5 GP · 54.8 OVR · 46.8 PPG · 85.3% FG","8 GP · 46.1 OVR · 40.9 PPG · 91.2% FG","8 GP · 45.1 OVR · 36.3 PPG · 8.4 APG","5 GP · 43.2 OVR · 37.8 PPG","6 GP · 41 OVR · 20 APG · 90.2% FG","5 GP · 38 OVR · 29.4 PPG · 88% 3PT","7 GP · 36.9 OVR · 30.6 PPG","10 GP · 36.3 OVR · 18 APG · 2.6 BPG"]},
{l:"S15 W1",d:"11/9/26",t:["Cahmmie","LeBewwy","ccm2222","desznd","scamaholic"],r:["6 GP · 106.5 OVR · 107.5 PPG","2 GP · 80 OVR","2 GP · 70 OVR","2 GP · 64 OVR","6 GP · 62.1 OVR"]},
{l:"S15 W2",d:"11/13/26",t:["Cahmmie","LeBewwy","scamaholic","ccm2222","desznd","kasotheboss1011","Rojifornia","vAcevx","siashtake","laceshop"],r:["4 GP · 114.6 OVR · 111.8 PPG","4 GP · 78.8 OVR · 65.8 PPG · 83% FG · 91.7% 3PT","10 GP · 64.2 OVR · 55.9 PPG","4 GP · 64.1 OVR · 42.3 PPG · 15.8 APG","2 GP · 64 OVR · 44 PPG · 8 SPG · 92.9% FG","2 GP · 60.5 OVR · 51.5 PPG","1 GP · 57 OVR · 38 PPG · 20 APG","4 GP · 56.4 OVR · 48.3 PPG","1 GP · 55 OVR · 51 PPG","1 GP · 50 OVR · 37 APG"]},
{l:"S16 W1",d:"12/20/26",t:["whatare_udoing24","shotflick","blessedjei","K20MyHo","o6il","e88d","fallenvirtue","AusarThonnpson","OOFSALOT2312","PatrickMahomesI5QB"],r:["7 GP · 33.1 PPG · 24 APG · 8 SPG","8 GP · 64.1 PPG · 95.1% 3PT","6 GP · 33 PPG · 11.8 APG · 5.2 RPG","8 GP · 36.1 PPG · 7.9 SPG · 9 STK","8 GP · 22.3 APG · 1.5 BPG · 4.0 AST/TO","6 GP · 28.8 PPG · 12.2 APG","6 GP · 41.3 PPG · 3.5 RPG","6 GP · 24.3 PPG · 11.2 APG · 6.5 SPG","5 GP · 27.2 PPG · 11.6 APG · 6 SPG","10 GP · 24.3 PPG · 10.8 APG"]},
{l:"S16 W2",d:"12/26/26",t:["shotflick","angentdrake","chemicalninja2012","scamaholic","fallenvirtue","vAcevx","blessedjei","xkhl","whatare_udoing24","o6il"],r:["12 GP · 74.4 OVR · 69.7 PPG · 90.3% 3PT","10 GP · 66.7 OVR · 50.7 PPG · 12.8 APG","9 GP · 66 OVR · 40.3 PPG · 25.7 APG","6 GP · 62.4 OVR · 52.5 PPG","10 GP · 51.8 OVR · 42 PPG","7 GP · 51.1 OVR · 44.9 PPG · 94% 3PT","11 GP · 50.4 OVR · 37 PPG · 11.1 APG","8 GP · 50.1 OVR · 41.1 PPG","11 GP · 50 OVR · 24.9 APG · 7 SPG","12 GP · 50 OVR · 26.4 APG · 3.6 AST/TO"]}
];
