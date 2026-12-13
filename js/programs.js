/* Evenfold program library: free, original programs built from the exercise list.
   Names are descriptive on purpose (no trademarked program names).
   Exercise rows: [exercise id, sets, reps]. Reps use a range so next-session targets work. */

/* ---------- extra exercises the programs need ---------- */
const EXL2={
 // bodyweight, lower body
 squat_bw:['Bodyweight squat','Quads','C','bw',['Feet about shoulder width, toes turned out slightly.','Sit your hips back and down, knees tracking over your toes, chest up.','Go as deep as you can with heels down, then stand up tall.'],'Heels lifting or knees caving inward.','goblet','squat'],
 lunge_rev:['Reverse lunge','Quads','C','bw',['Stand tall, then step one foot back.','Lower until both knees are bent about 90°, front heel down.','Push through the front foot to return. Alternate legs or finish one side.'],'Front knee collapsing inward or leaning far forward.','db_lunge','split_squat'],
 step_up:['Step-up','Quads','C','bw',['Use a sturdy box, bench or stair about knee height or lower.','Put your whole foot on the step and drive through that heel to stand up.','Lower slowly with control. Do all reps on one leg, then switch.'],'Pushing off the back foot instead of the leg on the step.','split_squat','bss'],
 wall_sit:['Wall sit','Quads','I','bw',['Back flat on a wall, slide down until knees are near 90°.','Knees over ankles, weight in your heels.','Hold for time and breathe steadily.'],'Hands pushing on the thighs to help.','squat_bw','leg_ext'],
 sl_rdl:['Single-leg Romanian deadlift','Hamstrings','C','bw',['Stand on one leg with a soft knee. Hold a wall or chair lightly if needed.','Hinge at the hip, reaching your free leg back as your chest lowers.','Stop when you feel a hamstring stretch with a flat back, then stand tall.'],'Rounding the back or twisting the hips open.','rdl_db','sldl'],
 sl_bridge:['Single-leg glute bridge','Glutes','I','bw',['Lie on your back, one foot flat, the other leg lifted.','Drive through the heel to lift your hips until your body is a straight line.','Pause and squeeze at the top, then lower slowly.'],'Arching the lower back instead of using the glutes.','glute_bridge','db_hip_thrust'],
 calf_bw:['Single-leg calf raise','Calves','I','bw',['Stand on one foot on a step edge, holding a wall for balance.','Lower your heel below the step for a full stretch.','Rise as high as you can, pause, then lower slowly.'],'Bouncing out of the bottom.','db_calf','calf_stand'],
 jump_squat:['Jump squat','Quads','C','bw',['Squat to a comfortable depth with arms back.','Jump straight up, swinging your arms.','Land softly on the balls of your feet, knees bent, and reset.'],'Stiff-legged landings or knees caving in on landing.','squat_bw','goblet'],
 box_pistol:['Box pistol squat','Quads','C','bw',['Stand on one leg in front of a box or bench, other leg out in front.','Sit back slowly to touch the box with control.','Stand back up on one leg. Lower the box over time.'],'Dropping onto the box instead of controlling the descent.','bss','split_squat'],
 nordic:['Nordic hamstring curl','Hamstrings','I','bw',['Kneel with your ankles anchored under a couch, bar or a partner.','Keep a straight line from knees to head and lower forward as slowly as you can.','Catch yourself with your hands, then push back up lightly.'],'Bending at the hips instead of staying straight.','seated_curl','lying_curl'],
 // bodyweight, upper body
 incline_pushup:['Incline push-up','Chest','C','bw',['Hands on a bench, counter or wall, slightly wider than shoulders.','Body in a straight line from head to heels.','Lower your chest to the edge, then press away. Lower the surface as you get stronger.'],'Hips sagging or elbows flared straight out.','pushup','db_bench'],
 decline_pushup:['Decline push-up','Chest','C','bw',['Feet on a bench or step, hands on the floor.','Brace your core so your hips stay in line.','Lower your chest toward the floor, then press up.'],'Letting the lower back sag.','pushup','incline_db'],
 diamond_pushup:['Close-grip push-up','Triceps','C','bw',['Hands under your shoulders or closer, elbows close to your sides.','Body straight from head to heels.','Lower until your chest nearly touches your hands, then press up.'],'Elbows flaring wide, which shifts the work away from the triceps.','bench_dip','pushdown'],
 pike_pushup:['Pike push-up','Shoulders','C','bw',['Hands on the floor, hips high in an upside-down V.','Bend your elbows to lower the top of your head toward the floor in front of your hands.','Press back up. Put your feet on a box to make it harder.'],'Turning it into a regular push-up by dropping the hips.','db_sp','ohp'],
 bench_dip:['Bench dip','Triceps','C','bw',['Hands on the edge of a sturdy bench or chair behind you, fingers forward.','Bend your elbows to lower your hips, shoulders down away from your ears.','Stop at about 90° at the elbow and press back up.'],'Going so deep that the front of the shoulder hurts.','dips','diamond_pushup'],
 inv_row:['Inverted row','Back','C','bw',['Lie under a bar set at waist height (a sturdy table edge works at home).','Body straight, heels on the floor, pull your chest to the bar.','Lower with control. Walk your feet back to make it harder.'],'Hips sagging or shrugging the shoulders up.','db_row','cable_row1'],
 chinup:['Chin-up','Back','C','bw',['Hang from a bar with palms facing you, about shoulder width.','Pull your elbows down to your sides until your chin clears the bar.','Lower all the way to a straight-arm hang with control.'],'Kipping or cutting the range short.','pullup','lat_close'],
 neg_pullup:['Pull-up negative','Back','C','bw',['Jump or step up so your chin is over the bar.','Lower yourself as slowly as you can, aiming for 3 to 5 seconds.','Step down at the bottom and reset. Each rep is one slow lowering.'],'Dropping fast through the bottom half.','band_pulldown','lat_wide'],
 scap_pull:['Scapular pull-up','Back','I','bw',['Hang from the bar with straight arms.','Without bending your elbows, pull your shoulder blades down and back to lift your body slightly.','Relax back to a full hang. Small movement, slow reps.'],'Bending the elbows, which turns it into a partial pull-up.','straight_pd','face_pull'],
 hang:['Dead hang','Back','I','bw',['Grip the bar about shoulder width and hang with straight arms.','Keep your shoulders gently engaged, not up by your ears.','Hold for time. Builds grip and shoulder tolerance for pull-ups.'],'Holding your breath.','scap_pull','pullup'],
 wall_hs:['Wall handstand hold','Shoulders','I','bw',['Start with chest facing the wall, walk your feet up as your hands walk in.','Push the floor away, arms locked, body in a straight line.','Hold for time, then walk down with control. Go only as high as feels safe.'],'Arching the lower back into a banana shape.','pike_pushup','db_sp'],
 // core and conditioning
 hollow:['Hollow body hold','Abs','I','bw',['Lie on your back, press your lower back into the floor.','Lift your shoulders and legs slightly, arms reaching past your head.','Hold the shape. Bend your knees to make it easier.'],'Lower back lifting off the floor.','dead_bug','plank'],
 side_plank:['Side plank','Abs','I','bw',['Lie on your side, elbow under your shoulder.','Lift your hips so your body is a straight line.','Hold, then switch sides. Bend the bottom knee to make it easier.'],'Hips sagging toward the floor.','plank','dead_bug'],
 bird_dog:['Bird dog','Abs','I','bw',['On hands and knees, back flat.','Reach one arm forward and the opposite leg back without tilting your hips.','Pause, return, then switch sides.'],'Arching the back or rotating the hips.','dead_bug','plank'],
 mtn_climber:['Mountain climber','Abs','C','bw',['Start in a high plank, hands under shoulders.','Drive one knee toward your chest, then switch legs quickly.','Keep your hips level with your shoulders.'],'Hips piking up high.','plank','hollow'],
 burpee:['Burpee','Quads','C','bw',['Squat down and put your hands on the floor.','Step or jump your feet back to a plank, then bring them back in.','Stand up and add a small jump if you want. Step instead of jump to make it easier.'],'Letting the lower back sag in the plank.','jump_squat','squat_bw'],
 l_sit:['Tuck L-sit','Abs','I','bw',['Sit between two sturdy chairs, parallel bars or on the floor with hands by your hips.','Press down to lift your hips, knees tucked to your chest.','Hold for time. Straighten one leg, then both, as you get stronger.'],'Shoulders shrugged up to your ears.','hanging_lr','hollow'],
 box_jump:['Box jump','Quads','C','bw',['Stand a short step from a low, stable box.','Swing your arms and jump up, landing softly with both feet fully on the box.','Stand tall, then step down. Do not jump down.'],'Using a box so high that you land in a deep squat.','jump_squat','squat_bw'],
 // kettlebell
 kb_swing:['Kettlebell swing','Hamstrings','C','kb',['Bell a foot in front of you. Hinge, grab it and hike it back between your legs.','Snap your hips forward to float the bell to chest height. Arms just guide it.','Let it fall back into the hinge and repeat. Power comes from the hips, not a squat.'],'Squatting the swing or lifting it with the arms.','rdl_db','deadlift'],
 kb_deadlift:['Kettlebell deadlift','Hamstrings','C','kb',['Bell between your feet. Hinge at the hips with a flat back.','Grip the handle, brace, and stand up tall by driving your hips forward.','Lower it the same way, hips back first.'],'Rounding the back to reach the bell.','rdl_db','kb_swing'],
 kb_press:['Kettlebell overhead press','Shoulders','C','kb',['Hold the bell at your shoulder in the rack position, wrist straight.','Brace your glutes and core and press straight up until your arm is locked.','Lower back to the rack with control. Finish one side, then switch.'],'Leaning back to push the weight up.','db_sp','ohp'],
 kb_row:['Kettlebell row','Back','C','kb',['One hand and knee on a bench, or a staggered stance with one hand on your thigh.','Pull the bell toward your hip, elbow close to your side.','Lower until your arm is straight.'],'Twisting your torso to lift the weight.','db_row','cable_row1'],
 kb_goblet:['Kettlebell goblet squat','Quads','C','kb',['Hold the bell by the horns at your chest.','Squat down between your knees, elbows inside them, chest up.','Drive through your whole foot to stand.'],'Letting the chest fall forward.','goblet','squat'],
 tgu:['Turkish get-up','Abs','C','kb',['Lie down holding a light bell straight up, eyes on it the whole time.','Move step by step: roll to elbow, to hand, bridge, sweep the leg through, kneel, stand.','Reverse every step to lie back down. Learn it with no weight or a shoe first.'],'Rushing or letting the arm drift from vertical.','side_plank','plank'],
 // bands
 band_pullapart:['Band pull-apart','Shoulders','I','band',['Hold a light band at shoulder height, arms straight, hands shoulder-width.','Pull the band apart by squeezing your shoulder blades together.','Return slowly. Keep your ribs down.'],'Shrugging or arching the lower back.','face_pull','db_rear'],
 band_row:['Band row','Back','C','band',['Anchor a band at chest height, or loop it around your feet while seated.','Pull your elbows back past your ribs, shoulder blades together.','Return slowly with straight arms.'],'Leaning back to make the pull easier.','db_row','seated_row'],
 band_pulldown:['Band-assisted pull-up','Back','C','band',['Loop a band over the bar and put one knee or foot in it.','Start from a straight-arm hang and pull your chest toward the bar.','Lower with control. Use lighter bands as you get stronger.'],'Bouncing out of the bottom using the band.','lat_wide','neg_pullup'],
 // barbell variations
 front_squat:['Front squat','Quads','C','gym',['Bar resting on the front of your shoulders, elbows high.','Sit straight down between your heels, chest tall.','Drive up through your whole foot, keeping the elbows up.'],'Elbows dropping, which tips the bar forward.','goblet','squat'],
 pause_bench:['Paused bench press','Chest','C','gym',['Set up as for a normal bench press.','Lower to your chest and hold it still for about one second, staying tight.','Press up powerfully. Use about 10% less weight than your normal bench.'],'Relaxing or sinking the bar into your chest during the pause.','bench','db_bench'],
 rdl_bb:['Barbell Romanian deadlift','Hamstrings','C','gym',['Stand with the bar at your hips, soft knees.','Push your hips back, sliding the bar down your thighs with a flat back.','Stop at a strong hamstring stretch, usually just below the knee, and stand up.'],'Rounding the back to reach lower.','rdl_db','sldl'],
 power_clean:['Hang power clean','Hamstrings','C','gym',['Hold the bar at mid-thigh, hips back, arms long.','Jump the hips forward and shrug, pulling yourself under the bar.','Catch it on the front of your shoulders, elbows high, in a quarter squat. Learn it with a coach or light weight first.'],'Pulling early with the arms instead of driving with the hips.','kb_swing','box_jump']
};
for(const [id,a] of Object.entries(EXL2)){if(EX[id])continue;EX[id]={id,n:a[0],m:a[1],t:a[2],eq:a[3],cues:a[4],bad:a[5],alt:a[6],b:a[7]};EX_BY_NAME[a[0]]=EX[id]}

/* ---------- sources used by program notes ---------- */
Object.assign(SRC,{
 who20:['Bull et al. 2020, Br J Sports Med: WHO guidelines on physical activity (muscle strengthening 2+ days a week)','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7719906/'],
 lowload:['Schoenfeld et al. 2017, J Strength Cond Res: light and heavy loads build similar muscle when sets are hard','https://pubmed.ncbi.nlm.nih.gov/28834797/'],
 loadnma:['Lopez et al. 2021, Med Sci Sports Exerc: load and muscle growth, network meta-analysis','https://pubmed.ncbi.nlm.nih.gov/33433148/']
});

/* ---------- the programs ---------- */
// equip: gym | db (dumbbells at home) | bw (body weight only) | bar (pull-up bar + body weight) | kb | band
const D=(name,focus,ex,fin)=>({name,focus,ex,fin:fin||''});
const PROGRAMS=[
 // ready-made splits that already power setup
 {id:'tpl2',tpl:2,name:'Full Body 2 Day',cat:'Gym',level:'Beginner',equip:'gym',min:50,focus:['Full body','Beginner','Busy weeks'],mus:['Quads','Chest','Back'],src:['who20','freq']},
 {id:'tpl3',tpl:3,name:'Full Body 3 Day',cat:'Gym',level:'Beginner',equip:'gym',min:55,focus:['Full body','Beginner','Hypertrophy'],mus:['Quads','Chest','Back','Glutes'],src:['freq','freq19'],pick:1},
 {id:'tplul',tpl:4,name:'Upper Lower 4 Day',cat:'Gym',level:'Intermediate',equip:'gym',min:60,focus:['Hypertrophy','Upper lower','Strength'],mus:['Chest','Back','Quads','Hamstrings'],src:['freq','schoenfeld17']},
 {id:'tplppl3',tpl:'ppl3',name:'PPL 3 Day',cat:'Gym',level:'Intermediate',equip:'gym',min:70,focus:['Hypertrophy','Push pull legs'],mus:['Chest','Back','Quads'],src:['schoenfeld17']},
 {id:'tplppl6',tpl:6,name:'PPL 6 Day',cat:'Gym',level:'Advanced',equip:'gym',min:65,focus:['Hypertrophy','Push pull legs','High volume'],mus:['Chest','Back','Shoulders','Quads'],src:['freq19','schoenfeld17']},
 {id:'tplulppl',tpl:5,name:'Upper Lower + PPL 5 Day',cat:'Gym',level:'Intermediate',equip:'gym',min:65,focus:['Hypertrophy','Hybrid split'],mus:['Chest','Back','Quads','Shoulders'],src:['freq19']},
 {id:'tplulf',tpl:'ulf',name:'Upper Lower Full 3 Day',cat:'Gym',level:'Beginner',equip:'gym',min:60,focus:['Hypertrophy','3 days'],mus:['Chest','Back','Quads'],src:['freq']},
 {id:'tplbro',tpl:'bro',name:'Body Part Split 5 Day',cat:'Gym',level:'Intermediate',equip:'gym',min:60,focus:['Hypertrophy','One muscle a day'],mus:['Chest','Back','Shoulders','Biceps','Triceps'],src:['freq','schoenfeld17']},
 {id:'tplarn',tpl:'arnold',name:'Chest Back / Shoulders Arms / Legs 6 Day',cat:'Gym',level:'Advanced',equip:'gym',min:70,focus:['Hypertrophy','High volume'],mus:['Chest','Back','Shoulders','Biceps'],src:['schoenfeld17']},

 // strength
 {id:'bb5x5',name:'Beginner 5×5',cat:'Strength',level:'Beginner',equip:'gym',min:50,focus:['Strength','Barbell','Beginner'],mus:['Quads','Glutes','Chest','Back'],src:['acsm'],
  who:'New to barbells and want to get strong on the big lifts with a simple plan.',
  how:'Alternate A and B, three days a week. Each session, if you got every rep, add the smallest jump next time (about 2.5 kg / 5 lb on upper-body lifts, 2.5 to 5 kg / 5 to 10 lb on squats and deadlifts). Miss the same weight three sessions in a row? Drop 10% and build back up.',
  days:{mon:D('Day A','Squat, bench, row',[['squat',5,'5–5'],['bench',5,'5–5'],['bb_row',5,'5–5'],['plank',2,'30–45']]),wed:D('Day B','Squat, press, deadlift',[['squat',5,'5–5'],['ohp',5,'5–5'],['deadlift',1,'5–5'],['hanging_lr',2,'8–12']]),fri:D('Day A','Squat, bench, row',[['squat',5,'5–5'],['bench',5,'5–5'],['bb_row',5,'5–5'],['plank',2,'30–45']])}},
 {id:'pl4',name:'Powerlifting 4-Week Block',cat:'Strength',level:'Advanced',equip:'gym',min:75,focus:['Powerlifting','Strength','Squat bench deadlift'],mus:['Quads','Chest','Hamstrings','Back'],src:['acsm'],
  who:'You know the squat, bench and deadlift well and want structured progress on your total.',
  how:'Set a training max at about 90% of your best single. Main lift: week 1, 4 sets of 6 at 70%; week 2, 4×5 at 75%; week 3, 4×4 at 80%; week 4, a lighter week of 3×5 at 60%. Then add 2.5 kg / 5 lb to bench and press maxes and 5 kg / 10 lb to squat and deadlift, and start again. Leave 1 to 2 reps in reserve on every set.',
  days:{mon:D('Squat day','Squat',[['squat',4,'4–6'],['pause_bench',3,'5–8'],['rdl_bb',3,'6–8'],['leg_press',2,'8–12'],['cable_crunch',3,'10–15']],'Main lift follows the weekly percentages above.'),
   tue:D('Bench day','Bench',[['bench',4,'4–6'],['bb_row',4,'6–8'],['ohp',3,'6–8'],['lat_wide',3,'8–12'],['pushdown',3,'10–15']],'Main lift follows the weekly percentages above.'),
   thu:D('Deadlift day','Deadlift',[['deadlift',4,'4–6'],['front_squat',3,'5–8'],['seated_curl',3,'10–12'],['back_ext',3,'10–15'],['hanging_lr',3,'8–12']],'Main lift follows the weekly percentages above.'),
   fri:D('Press day','Overhead press and bench volume',[['ohp',4,'4–6'],['cgbench',3,'6–8'],['cs_row',3,'8–12'],['face_pull',3,'12–20'],['ez_curl',3,'8–12']],'Main lift follows the weekly percentages above.')}},
 {id:'pb4',name:'Powerbuilding 4 Day',cat:'Strength',level:'Intermediate',equip:'gym',min:70,focus:['Strength','Hypertrophy','Powerbuilding'],mus:['Quads','Chest','Back','Shoulders'],src:['acsm','schoenfeld17'],
  who:'You want to get stronger on the big lifts and still build muscle.',
  how:'Start each day with one heavy lift for 3 to 5 reps, then do muscle-building work for 8 to 15 reps. Add weight to the heavy lift when you hit the top of the rep range on every set.',
  days:{mon:D('Upper strength','Bench',[['bench',4,'3–5'],['bb_row',4,'5–8'],['incline_db',3,'8–12'],['lat_wide',3,'8–12'],['cable_lat',3,'12–20'],['pushdown',2,'10–15']]),
   tue:D('Lower strength','Squat',[['squat',4,'3–5'],['rdl_bb',3,'6–8'],['leg_press',3,'10–12'],['seated_curl',3,'10–15'],['calf_stand',3,'8–12']]),
   thu:D('Upper muscle','Shoulders and back',[['ohp',3,'5–8'],['pullup',3,'6–10'],['machine_chest',3,'8–12'],['cable_row1',3,'10–12'],['ez_curl',3,'8–12'],['tri_oh',3,'10–15']]),
   fri:D('Lower muscle','Deadlift',[['deadlift',3,'3–5'],['hack',3,'8–12'],['hip_thrust',3,'8–12'],['leg_ext',3,'12–15'],['lying_curl',3,'10–15'],['hanging_lr',3,'8–12']])}},

 // hypertrophy styles
 {id:'autohyp',name:'Autoregulated Hypertrophy',cat:'Hypertrophy',level:'Intermediate',equip:'gym',min:60,focus:['Hypertrophy','Upper lower','Effort-based'],mus:['Chest','Back','Quads','Hamstrings'],src:['refalo','schoenfeld17','loadnma'],
  who:'You want muscle growth without chasing fixed numbers. Effort sets the weight.',
  how:'Pick a weight you can lift for the rep range while stopping 1 to 3 reps short of failure (RIR 1 to 3). Rate each set. If a set felt easier than RIR 3, go up next time. If you hit failure early, stay or drop slightly. Add one set per exercise in weeks 3 and 4, then take an easy week.',
  days:{mon:D('Upper A','Chest and back',[['incline_db',3,'8–12'],['cs_row',3,'8–12'],['machine_sp',3,'8–12'],['lat_close',3,'10–12'],['cable_fly_lh',2,'12–15'],['incline_curl',2,'10–15']]),
   tue:D('Lower A','Quads',[['hack',3,'8–12'],['rdl_bb',3,'8–10'],['leg_ext',3,'12–15'],['seated_curl',3,'10–15'],['calf_seated',3,'12–15']]),
   thu:D('Upper B','Back and shoulders',[['lat_wide',3,'8–12'],['machine_chest',3,'8–12'],['seated_row',3,'10–12'],['cable_lat',3,'12–20'],['tri_oh',2,'10–15'],['cable_hammer',2,'10–15']]),
   fri:D('Lower B','Glutes and hamstrings',[['squat',3,'6–10'],['hip_thrust',3,'8–12'],['lying_curl',3,'10–15'],['split_squat',2,'10–12'],['calf_stand',3,'8–12']])}},
 {id:'lean5',name:'Lean Physique Split',cat:'Hypertrophy',level:'Intermediate',equip:'gym',min:60,focus:['Hypertrophy','Physique','Shoulders and arms'],mus:['Shoulders','Back','Chest','Biceps','Triceps'],src:['schoenfeld17','freq19'],
  who:'You want a balanced look with extra shoulder, upper chest and arm work.',
  how:'Work in the 8 to 15 rep range, 1 to 2 reps short of failure. When you hit the top of the range on every set, add a little weight. Pair it with your calorie target for a lean result.',
  days:{mon:D('Upper','Upper chest and back',[['incline_smith',3,'6–10'],['lat_wide',3,'8–12'],['cable_fly_lh',3,'12–15'],['cs_row',3,'8–12'],['cable_lat',3,'12–20']]),
   tue:D('Lower','Legs',[['hack',3,'8–12'],['rdl_bb',3,'8–10'],['leg_ext',3,'12–15'],['seated_curl',3,'10–15'],['calf_stand',3,'8–12']]),
   wed:D('Push','Shoulders and chest',[['machine_sp',3,'8–12'],['machine_chest',3,'8–12'],['machine_lat',4,'12–20'],['pushdown',3,'10–15'],['tri_oh',3,'10–15']]),
   fri:D('Pull','Back and biceps',[['pullup',3,'6–10'],['machine_row',3,'10–12'],['face_pull',3,'12–20'],['ez_preacher',3,'8–12'],['cable_hammer',3,'10–15']]),
   sat:D('Shoulders and arms','Arms',[['db_sp',3,'8–12'],['db_lat',4,'12–20'],['db_rear',3,'12–20'],['incline_curl',3,'10–15'],['db_skull',3,'10–12'],['hanging_lr',3,'8–12']])}},
 {id:'glute4',name:'Glutes and Lower Body Focus',cat:'Hypertrophy',level:'Intermediate',equip:'gym',min:60,focus:['Glutes','Lower body','Hypertrophy'],mus:['Glutes','Hamstrings','Quads'],src:['schoenfeld17','freq'],
  who:'Your main goal is stronger, bigger glutes and legs, with enough upper-body work to stay balanced.',
  how:'Two lower days and two upper days. Add weight or reps on hip thrusts and squats each week. Hip thrust machine busy? Use a barbell on a bench or the dumbbell version.',
  days:{mon:D('Lower A','Glutes',[['hip_thrust',4,'8–12'],['bss',3,'8–12'],['rdl_bb',3,'8–10'],['abduction',3,'12–20'],['kickback',2,'12–15']]),
   tue:D('Upper A','Back and shoulders',[['lat_wide',3,'8–12'],['incline_db',3,'8–12'],['cable_row1',3,'10–12'],['cable_lat',3,'12–20'],['pushdown',2,'10–15']]),
   thu:D('Lower B','Quads and glutes',[['squat',3,'6–10'],['hip_thrust',3,'10–15'],['leg_press',3,'10–15'],['lying_curl',3,'10–15'],['back_ext',3,'12–15']]),
   fri:D('Upper B','Chest and arms',[['machine_chest',3,'8–12'],['seated_row',3,'10–12'],['db_sp',3,'8–12'],['db_curl',2,'10–15'],['plank',3,'30–45']])}},

 // short on time
 {id:'min2',name:'Minimalist 2 × 45 Minutes',cat:'Short on time',level:'Beginner',equip:'gym',min:45,focus:['Full body','Minimal time','Health'],mus:['Quads','Chest','Back'],src:['who20','lowload'],
  who:'You have about 90 minutes a week and want the most return for it.',
  how:'Two full-body sessions with big movements. Take every set close to failure (1 to 2 reps left). Two sessions a week meets the WHO advice for muscle-strengthening activity.',
  days:{mon:D('Full body A','Squat and push',[['leg_press',3,'8–12'],['machine_chest',3,'8–12'],['lat_wide',3,'8–12'],['seated_curl',2,'10–15'],['plank',2,'30–45']]),
   thu:D('Full body B','Hinge and pull',[['rdl_db',3,'8–12'],['machine_sp',3,'8–12'],['seated_row',3,'8–12'],['leg_ext',2,'12–15'],['dead_bug',2,'8–12']])}},
 {id:'express3',name:'Express 30-Minute Full Body',cat:'Short on time',level:'Beginner',equip:'db',min:30,focus:['Full body','Supersets','30 minutes'],mus:['Quads','Chest','Back','Glutes'],src:['who20','lowload'],
  who:'Busy days. Just a pair of dumbbells and half an hour.',
  how:'Do the exercises as pairs back to back (1 with 2, 3 with 4) and rest 60 to 90 seconds after each pair. Add reps first, then weight.',
  days:{mon:D('Express A','Full body',[['goblet',3,'8–12'],['db_bench',3,'8–12'],['rdl_db',3,'8–12'],['db_row',3,'8–12'],['plank',2,'30–45']]),
   wed:D('Express B','Full body',[['split_squat',3,'8–12'],['db_sp',3,'8–12'],['db_hip_thrust',3,'10–15'],['db_pullover',3,'10–12'],['dead_bug',2,'8–12']]),
   fri:D('Express C','Full body',[['db_lunge',3,'8–12'],['incline_db',3,'8–12'],['bss',2,'8–12'],['db_row',3,'8–12'],['db_curl',2,'10–15']])}},

 // home
 {id:'db3',name:'Dumbbell Full Body 3 Day',cat:'Home',level:'Beginner',equip:'db',min:50,focus:['Home','Dumbbells','Full body'],mus:['Quads','Chest','Back','Glutes'],src:['lowload','freq']},
 {id:'db4',name:'Dumbbell Upper Lower 4 Day',cat:'Home',level:'Intermediate',equip:'db',min:55,focus:['Home','Dumbbells','Upper lower'],mus:['Chest','Back','Quads','Hamstrings'],src:['lowload','freq'],
  who:'You train at home with adjustable dumbbells and a bench.',
  how:'When you can do the top of the rep range on every set, add weight. If your dumbbells max out, add reps, slow the lowering to 3 seconds, or switch to the single-leg version.',
  days:{mon:D('Upper A','Chest and back',[['db_bench',3,'8–12'],['db_row',3,'8–12'],['db_sp',3,'8–12'],['db_pullover',2,'10–12'],['db_curl',2,'10–15'],['db_oh_tri',2,'10–15']]),
   tue:D('Lower A','Quads',[['goblet',3,'8–15'],['rdl_db',3,'8–12'],['split_squat',3,'8–12'],['db_calf',3,'10–15'],['dead_bug',3,'8–12']]),
   thu:D('Upper B','Shoulders and back',[['incline_db',3,'8–12'],['db_row',3,'10–12'],['db_lat',3,'12–20'],['db_rear',3,'12–20'],['db_hammer',2,'10–15'],['db_skull',2,'10–12']]),
   fri:D('Lower B','Glutes and hamstrings',[['bss',3,'8–12'],['db_hip_thrust',3,'10–15'],['sl_rdl',3,'8–12'],['db_lunge',2,'10–12'],['side_plank',2,'20–40']])}},
 {id:'bw3',name:'Bodyweight Foundation',cat:'Home',level:'Beginner',equip:'bw',min:35,focus:['Bodyweight','Full body','No equipment'],mus:['Quads','Chest','Glutes','Abs'],src:['who20','lowload'],
  who:'No equipment, no gym. Floor space, a chair and a sturdy table.',
  how:'Start with the easiest version you can do for the rep range with good form. When you can do the top of the range on every set, move to the harder version: incline push-up to push-up to decline push-up, squat to reverse lunge to box pistol. Light loads build muscle well when sets are taken close to failure.',
  days:{mon:D('Full body A','Push and squat',[['squat_bw',3,'12–20'],['incline_pushup',3,'8–15'],['inv_row',3,'6–12'],['glute_bridge',3,'12–20'],['plank',3,'20–45']]),
   wed:D('Full body B','Lunge and pull',[['lunge_rev',3,'8–12'],['pushup',3,'5–15'],['inv_row',3,'6–12'],['sl_rdl',2,'8–12'],['dead_bug',3,'8–12']]),
   fri:D('Full body C','Single leg and core',[['step_up',3,'8–12'],['pike_pushup',3,'5–10'],['bench_dip',3,'8–12'],['sl_bridge',3,'10–15'],['side_plank',2,'20–40']])}},
 {id:'bwband4',name:'Home Bands and Bodyweight 4 Day',cat:'Home',level:'Intermediate',equip:'band',min:40,focus:['Home','Bands','Upper lower'],mus:['Back','Chest','Quads','Glutes'],src:['lowload'],
  who:'A set of resistance bands plus your body weight. Good for small spaces and travel.',
  how:'Choose a band or exercise version where the last 2 reps are hard. Progress by moving to a heavier band, standing farther from the anchor, or adding reps.',
  days:{mon:D('Upper A','Push and pull',[['pushup',3,'8–15'],['band_row',3,'10–15'],['pike_pushup',3,'5–10'],['band_pullapart',3,'15–20'],['diamond_pushup',2,'6–12']]),
   tue:D('Lower A','Squat',[['squat_bw',3,'15–25'],['lunge_rev',3,'10–12'],['sl_bridge',3,'10–15'],['calf_bw',3,'10–15'],['hollow',3,'15–30']]),
   thu:D('Upper B','Pull focus',[['inv_row',3,'6–12'],['decline_pushup',3,'6–12'],['band_row',3,'12–15'],['band_pullapart',3,'15–20'],['bench_dip',2,'8–12']]),
   fri:D('Lower B','Hinge',[['sl_rdl',3,'8–12'],['step_up',3,'8–12'],['wall_sit',3,'30–60'],['glute_bridge',3,'15–20'],['bird_dog',3,'8–12']])}},
 {id:'kb3',name:'Kettlebell Full Body',cat:'Home',level:'Beginner',equip:'kb',min:40,focus:['Kettlebell','Full body','Conditioning'],mus:['Hamstrings','Glutes','Shoulders','Back'],src:['who20'],
  who:'One or two kettlebells at home and you want strength plus conditioning.',
  how:'Learn the hinge with deadlifts before swings. Add reps until you reach the top of the range, then move up one bell size. Keep swings crisp and stop a set when form fades.',
  days:{mon:D('Day A','Hinge and press',[['kb_deadlift',3,'8–12'],['kb_goblet',3,'8–12'],['kb_press',3,'6–10'],['kb_row',3,'8–12'],['plank',2,'30–45']]),
   wed:D('Day B','Swing and squat',[['kb_swing',5,'10–15'],['split_squat',3,'8–12'],['pushup',3,'8–15'],['kb_row',3,'8–12'],['side_plank',2,'20–40']]),
   fri:D('Day C','Get-ups and carries',[['tgu',3,'2–3'],['kb_goblet',3,'10–15'],['kb_swing',4,'10–15'],['kb_press',3,'6–10'],['dead_bug',2,'8–12']])}},
 {id:'travel',name:'Travel 20-Minute Workout',cat:'Home',level:'Beginner',equip:'bw',min:20,focus:['Bodyweight','Travel','Circuit'],mus:['Quads','Chest','Abs'],src:['who20'],
  who:'Hotel rooms, holidays and days when 20 minutes is all you have.',
  how:'Do it as a circuit: one set of each exercise, rest 1 minute, repeat 3 to 4 rounds. Beat your total reps next time.',
  days:{mon:D('Circuit A','Full body',[['squat_bw',4,'15–20'],['pushup',4,'8–15'],['lunge_rev',4,'8–12'],['mtn_climber',4,'20–30']]),
   thu:D('Circuit B','Full body',[['step_up',4,'10–12'],['pike_pushup',4,'5–10'],['glute_bridge',4,'15–20'],['plank',4,'30–45']])}},

 // calisthenics
 {id:'cali1',name:'Calisthenics Beginner',cat:'Calisthenics',level:'Beginner',equip:'bar',min:45,focus:['Calisthenics','Pull-up bar','Skills'],mus:['Back','Chest','Quads','Abs'],src:['lowload','who20'],
  who:'You have a pull-up bar (or a playground) and want to build to your first real pull-ups, push-ups and dips.',
  how:'Each move has a ladder. Pull: dead hang, scapular pull-ups, negatives, band-assisted, then full pull-ups. Push: incline, full, then decline push-ups. When you can do the top of the range for every set, move up one step.',
  days:{mon:D('Day A','Pull and push',[['hang',3,'20–40'],['neg_pullup',3,'3–5'],['incline_pushup',3,'8–15'],['squat_bw',3,'15–20'],['hollow',3,'15–30']]),
   wed:D('Day B','Rows and legs',[['scap_pull',3,'8–12'],['inv_row',3,'6–12'],['pushup',3,'5–12'],['lunge_rev',3,'8–12'],['side_plank',2,'20–40']]),
   fri:D('Day C','Volume',[['band_pulldown',3,'5–10'],['bench_dip',3,'8–12'],['pike_pushup',3,'5–10'],['step_up',3,'8–12'],['l_sit',3,'10–20']])}},
 {id:'cali2',name:'Calisthenics Intermediate',cat:'Calisthenics',level:'Intermediate',equip:'bar',min:55,focus:['Calisthenics','Strength','Skills'],mus:['Back','Chest','Shoulders','Quads'],src:['lowload'],
  who:'You can do about 5 pull-ups and 15 push-ups and want strength and skills like L-sits and pistols.',
  how:'Upper and lower days twice a week. When a rep range gets easy, make the move harder: slower lowering, a pause at the hardest point, or the next progression (feet-elevated pike to wall handstand, box pistol to a lower box).',
  days:{mon:D('Upper A','Vertical pull and push',[['pullup',4,'5–8'],['dips',3,'6–10'],['pike_pushup',3,'6–10'],['inv_row',3,'8–12'],['l_sit',3,'10–20']]),
   tue:D('Lower A','Single leg',[['box_pistol',3,'5–8'],['nordic',3,'3–6'],['jump_squat',3,'6–8'],['calf_bw',3,'10–15'],['hollow',3,'20–40']]),
   thu:D('Upper B','Horizontal pull and push',[['chinup',4,'5–8'],['decline_pushup',3,'8–12'],['wall_hs',3,'15–30'],['diamond_pushup',3,'8–12'],['hanging_lr',3,'6–10']]),
   fri:D('Lower B','Strength endurance',[['lunge_rev',3,'10–12'],['sl_rdl',3,'8–12'],['step_up',3,'10–12'],['sl_bridge',3,'12–15'],['side_plank',3,'30–45']])}},
 {id:'pullup',name:'First Pull-Up Plan',cat:'Calisthenics',level:'Beginner',equip:'bar',min:25,focus:['Pull-ups','Skill','Add-on'],mus:['Back','Biceps'],src:['acsm'],
  who:'You cannot do a pull-up yet. Add this to any program or do it on its own.',
  how:'Three short sessions a week. Make the negatives slower each week (aim for 5 seconds). Test one full pull-up every two weeks. Most people get the first one in 4 to 10 weeks.',
  days:{mon:D('Pull practice A','Hang and negatives',[['hang',3,'20–40'],['scap_pull',3,'8–12'],['neg_pullup',4,'3–5'],['inv_row',3,'8–12']]),
   wed:D('Pull practice B','Assisted',[['band_pulldown',4,'5–8'],['inv_row',3,'8–12'],['db_curl',2,'10–15'],['hollow',3,'15–30']]),
   fri:D('Pull practice C','Negatives',[['scap_pull',3,'8–12'],['neg_pullup',4,'3–5'],['hang',2,'30–45'],['band_pullapart',2,'15–20']])}},
 {id:'pushup',name:'Push-Up Progression',cat:'Calisthenics',level:'Beginner',equip:'bw',min:20,focus:['Push-ups','Skill','Add-on'],mus:['Chest','Triceps','Shoulders'],src:['lowload'],
  who:'Build from your first push-up to sets of 20. Works as an add-on.',
  how:'Find the lowest surface where you can do 8 good reps. Each week, lower the surface or add reps. Once floor push-ups reach 3 × 15, start decline push-ups.',
  days:{mon:D('Push A','Volume',[['incline_pushup',4,'8–15'],['pushup',2,'3–10'],['plank',3,'20–45']]),
   wed:D('Push B','Strength',[['pushup',4,'3–10'],['diamond_pushup',2,'5–10'],['bird_dog',2,'8–12']]),
   fri:D('Push C','Test',[['pushup',3,'5–15'],['pike_pushup',2,'5–10'],['hollow',2,'15–30']])}},

 // health and special
 {id:'joint3',name:'Joint-Friendly Machines 3 Day',cat:'Health',level:'Beginner',equip:'gym',min:45,focus:['Low impact','Machines','Health'],mus:['Quads','Chest','Back','Glutes'],src:['who20','acsm'],
  who:'Older lifters, anyone easing back from aches, or people who prefer guided machines. Check with your doctor or physiotherapist if you are recovering from an injury.',
  how:'Use a pain-free range and controlled reps (2 seconds up, 2 to 3 down). Stop 2 to 3 reps short of failure. Add weight in small steps once the top of the range feels steady.',
  days:{mon:D('Day A','Legs and push',[['leg_press',3,'10–15'],['machine_chest',3,'10–12'],['seated_row',3,'10–12'],['seated_curl',2,'10–15'],['bird_dog',2,'8–12']]),
   wed:D('Day B','Pull and hinge',[['lat_close',3,'10–12'],['machine_sp',2,'10–12'],['back_ext',2,'10–15'],['leg_ext',2,'12–15'],['side_plank',2,'15–30']]),
   fri:D('Day C','Full body',[['leg_press',3,'10–15'],['machine_row',3,'10–12'],['pec_deck',2,'12–15'],['abduction',2,'12–20'],['dead_bug',2,'8–12']])}},
 {id:'active2',name:'Active Aging Strength',cat:'Health',level:'Beginner',equip:'db',min:40,focus:['Health','Balance','Strength'],mus:['Quads','Glutes','Back'],src:['who20'],
  who:'Anyone wanting strength, balance and easier daily movement, including people over 65. Get a doctor’s OK first if you have a heart or joint condition.',
  how:'Two or three sessions a week. Hold a chair or wall for balance work at first. Add reps, then weight. WHO advises muscle-strengthening on 2 or more days a week, plus balance training for older adults.',
  days:{tue:D('Strength and balance A','Legs and posture',[['step_up',2,'8–12'],['goblet',2,'8–12'],['db_row',2,'10–12'],['sl_rdl',2,'6–10'],['bird_dog',2,'8–10']]),
   fri:D('Strength and balance B','Full body',[['squat_bw',2,'10–15'],['incline_pushup',2,'8–12'],['db_sp',2,'8–12'],['calf_bw',2,'10–15'],['side_plank',2,'15–30']])}},
 {id:'return3',name:'Back After a Break',cat:'Health',level:'Beginner',equip:'gym',min:50,focus:['Comeback','Full body','Gradual'],mus:['Quads','Chest','Back'],src:['acsm'],
  who:'You used to train but took months off. Ease back in without wrecking yourself with soreness.',
  how:'Weeks 1 and 2: 2 sets each at about 60% of your old weights, stopping 3 reps short. Weeks 3 and 4: 3 sets, stopping 2 short. From week 5, train normally. Strength usually returns faster than it took to build.',
  days:{mon:D('Full body A','Squat and push',[['squat',3,'8–10'],['bench',3,'8–10'],['lat_wide',3,'10–12'],['seated_curl',2,'10–15'],['plank',2,'30–45']]),
   wed:D('Full body B','Hinge and pull',[['rdl_bb',3,'8–10'],['ohp',3,'8–10'],['cs_row',3,'10–12'],['leg_ext',2,'12–15'],['dead_bug',2,'8–12']]),
   fri:D('Full body C','Single leg',[['leg_press',3,'10–12'],['incline_db',3,'8–12'],['seated_row',3,'10–12'],['split_squat',2,'8–12'],['cable_crunch',2,'10–15']])}},

 // hybrid and athletic
 {id:'hybrid',name:'Strength and Running Hybrid',cat:'Hybrid',level:'Intermediate',equip:'gym',min:50,focus:['Hybrid','Running','Strength'],mus:['Quads','Hamstrings','Back','Chest'],src:['who20','acsm'],
  who:'You want to lift and run without one ruining the other.',
  how:'Three lifting days plus two runs (log them on the Cardio tab). Keep most runs easy, where you can talk in full sentences. Put hard runs at least 6 hours away from leg days when you can.',
  days:{mon:D('Lift A','Lower strength',[['squat',3,'5–8'],['rdl_bb',3,'6–10'],['split_squat',2,'8–12'],['calf_stand',3,'10–15'],['plank',2,'30–45']],'Tuesday: easy run, 20 to 40 minutes.'),
   wed:D('Lift B','Upper',[['bench',3,'5–8'],['bb_row',3,'6–10'],['ohp',3,'6–10'],['lat_wide',3,'8–12'],['face_pull',2,'12–20']],'Thursday: intervals or a tempo run.'),
   sat:D('Lift C','Full body power',[['front_squat',3,'5–8'],['hip_thrust',3,'8–12'],['pullup',3,'5–10'],['db_bench',3,'8–12'],['side_plank',2,'20–40']],'Sunday: long easy run if you feel good.')}},
 {id:'athlete',name:'Athletic Performance',cat:'Hybrid',level:'Intermediate',equip:'gym',min:60,focus:['Power','Speed','Sport'],mus:['Quads','Glutes','Hamstrings','Back'],src:['acsm'],
  who:'You play a sport and want to jump higher, sprint faster and be harder to knock over.',
  how:'Do jumps and power work first, fresh, with full rest (2 to 3 minutes). Quality over fatigue: stop a power set as soon as speed drops. Learn the clean with a coach or swap it for kettlebell swings.',
  days:{mon:D('Power lower','Jump and squat',[['box_jump',4,'3–5'],['power_clean',4,'3–3'],['front_squat',3,'4–6'],['nordic',3,'3–6'],['side_plank',2,'20–40']]),
   wed:D('Power upper','Push and pull',[['pushup',3,'5–8'],['bench',4,'4–6'],['pullup',4,'5–8'],['kb_press',3,'6–8'],['hollow',3,'20–30']]),
   fri:D('Strength lower','Hinge and single leg',[['kb_swing',4,'8–10'],['deadlift',3,'3–5'],['bss',3,'6–8'],['calf_stand',3,'8–12'],['hanging_lr',3,'8–12']])}},
 {id:'core',name:'Core and Stability Add-On',cat:'Health',level:'Beginner',equip:'bw',min:15,focus:['Core','Add-on','Posture'],mus:['Abs','Glutes'],src:['acsm'],
  who:'A short add-on for any program, 2 or 3 times a week, after training or on rest days.',
  how:'Quality reps and steady breathing. Add 5 seconds to holds or 2 reps per side each week.',
  days:{tue:D('Core A','Anti-extension',[['dead_bug',3,'8–12'],['plank',3,'30–60'],['bird_dog',2,'8–12'],['glute_bridge',2,'12–15']]),
   thu:D('Core B','Anti-rotation',[['side_plank',3,'20–40'],['hollow',3,'15–30'],['mtn_climber',2,'20–30'],['sl_bridge',2,'10–12']])}}
];
// fill in the shared-template programs' text from the setup templates
PROGRAMS.forEach(p=>{if(p.tpl!=null){const t=TEMPLATES[p.tpl];p.who=p.who||t.why;p.how=p.how||'Add a rep each session within the range. When you hit the top of the range on every set, add a little weight and start again at the bottom. The app shows a target for every set based on last time.';}
 if(p.id==='db3'){p.tpl=3;p.dbVariant=1;p.who='Home training with dumbbells and a bench. Same plan as Full Body 3 Day with every move swapped for a dumbbell version.';p.how='When you hit the top of the rep range on every set, add weight. Out of weight? Add reps or slow the lowering to 3 seconds.'}});
const PROG_CATS=['All','Gym','Strength','Hypertrophy','Home','Calisthenics','Short on time','Health','Hybrid'];
const EQ_LABEL={gym:'Gym',db:'Dumbbells',bw:'No equipment',bar:'Pull-up bar',kb:'Kettlebell',band:'Bands'};
const TIMED=new Set(['plank','wall_sit','hang','wall_hs','hollow','side_plank','l_sit']);
const secs=r=>[r[0],r[1],TIMED.has(r[0])&&!/s$/.test(r[2])?r[2]+' s':r[2]];
function progDays(p){if(p.days){const o={};for(const [k,d] of Object.entries(p.days))o[k]={...d,ex:d.ex.map(secs)};return o}const t=TEMPLATES[p.tpl],o={};for(const [dk,key] of Object.entries(t.days)){const Dd=DAYS[key];o[dk]={name:Dd.name,focus:Dd.focus,fin:Dd.fin||'',ex:Dd.ex.map(([g,d,s,r])=>[p.dbVariant?d:g,s,r]).filter(x=>x[0])}}return o}
function progPerWeek(p){return Object.keys(progDays(p)).length}

/* ---------- explainer for picking a program ---------- */
Object.assign(GLOSS,{progs:['Picking a program','Most well-built programs work. Research points to a few things that matter more than the name of the split: train each muscle at least twice a week (WHO advises muscle-strengthening work on 2 or more days), do roughly 10 or more hard sets per muscle each week if muscle growth is the goal, take sets close to failure (about 1 to 3 reps left), and add a little weight or a rep over time. Light and heavy weights both build muscle when sets are hard; heavier work builds more maximal strength. Frequency matters less than total weekly sets once those are equal. So pick the plan that fits your week and equipment, and that you will keep doing.']});
GLOSS_SRC.progs=['who20','schoenfeld17','freq19','lowload','loadnma','refalo'];
