#!/usr/bin/env node
// RatMath correctness sync for the December 12 workspace. Run at the umbrella root.
// Staging and test runs take place in private clones under tmp/. No force pushes.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const root = fs.realpathSync(process.cwd());
for (const k of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY']) {
  if (process.env[k]) throw new Error('Run from a clean shell without '+k);
}
const join = path.join, read = f => fs.readFileSync(f);
const plan = {
  ".": {
    "repo": "ratmath/ratmath",
    "base": "ca6063a93bac54ae58d2fcd1ad771d3f5c014a4d",
    "target": "53f4471e6fdda8bd15fbae24cf9438931baf86fa",
    "main": "53f4471e6fdda8bd15fbae24cf9438931baf86fa",
    "files": [
      ".bun-version",
      "README.md",
      "agents.md",
      "bun.lock",
      "docs/design/library-roadmap.md",
      "package.json",
      "scripts/run-workspace-tests.js",
      ".github/workflows/correctness.yml",
      "docs/correctness.md",
      "patches/rix-bridge-0.2.0.patch",
      "scripts/check-binary64.py",
      "scripts/check-browser.mjs",
      "scripts/check-math.mjs",
      "scripts/check-packed.mjs",
      "scripts/math-status.mjs"
    ],
    "message": "Pin corrected math libraries and RiX hosts and add cross-runtime verification"
  },
  "rix-web": {
    "repo": "ratmath/rix-playground",
    "base": "47845291e4608424467640d8a74c09aa799e80ae",
    "target": "4090fc34e64c9c7d46b6be09e2291701d3d6e90c",
    "main": "4090fc34e64c9c7d46b6be09e2291701d3d6e90c",
    "files": [
      ".bun-version",
      "package.json"
    ],
    "message": "Align the supported Bun version with the workspace"
  },
  "core": {
    "repo": "ratmath/core",
    "base": "e8a3772720fef59609f482407034a45c36ae85b1",
    "target": "ac8083c329c61105c8aec366715744293b8784a5",
    "main": "ac8083c329c61105c8aec366715744293b8784a5",
    "files": [
      "src/range-arithmetic.js",
      "src/rational.js",
      "tests/range-arithmetic.test.js",
      "tests/rational.test.js"
    ],
    "message": "Round rational values to binary64 exactly and check range inputs"
  },
  "apps/forge": {
    "repo": "ratmath/ratforge",
    "base": "a6c165c5891bfe6022d8c270511ea6e3c7257db0",
    "target": "a6c165c5891bfe6022d8c270511ea6e3c7257db0",
    "main": "a6c165c5891bfe6022d8c270511ea6e3c7257db0",
    "files": [
      ".gitignore",
      "package.json",
      "src/db/db.test.ts",
      "src/db/index.ts",
      "src/db/tokens.ts"
    ],
    "message": "Isolate Forge test databases and use the workspace Core"
  },
  "apps/cel": {
    "repo": "ratmath/rix-ripple",
    "base": "e285b68b8e3ae3d5194cd37c98981ece7b8f371a",
    "target": "86b3c8c03bba93f9fc67a65378a6d4977f4a709f",
    "main": "9473212b163c802fed6503c3aba3def7341d8540"
  },
  "apps/calc": {
    "repo": "ratmath/ratcalc",
    "base": "7f3d62bff38f9530532cd6b00d851c6132036600",
    "target": "7f3d62bff38f9530532cd6b00d851c6132036600",
    "main": "54749de95f577c160240a9532791c7fef39a373b"
  },
  "apps/webcalc": {
    "repo": "ratmath/ratcalc-web",
    "base": "ebccf621af99a42ca5eeaa87ce855b4a1e0db02c",
    "target": "ebccf621af99a42ca5eeaa87ce855b4a1e0db02c",
    "main": "5035191374c949a6fed9cd513d7d20018cd3c3bd"
  },
  "paper": {
    "repo": "jostylr/Reals-as-Oracles",
    "base": "5237fe260bd2bec182a5a191cc4d987b38109f1f",
    "target": "5237fe260bd2bec182a5a191cc4d987b38109f1f",
    "main": "4139ce83586a599aa0f5677278141aa94314d2b7"
  },
  "rix": {
    "repo": "ratmath/rix",
    "base": "d630803844e2f9cf9098f0dcbef44e8b281c7b5f",
    "target": "70ebadaaa76dee43a14e6f3281a11b2da78c931c",
    "main": "70ebadaaa76dee43a14e6f3281a11b2da78c931c",
    "files": [
      ".bun-version",
      ".github/workflows/ci.yml",
      ".github/workflows/release-verification.yml",
      "README.md",
      "bin/generated/live-runtime/manifest.json",
      "bin/generated/live-runtime/rix-page.js",
      "documentation/design/certified-approximations-and-undecided.md",
      "package.json",
      "plugins/generated/rix-sources.js",
      "plugins/oracle/oracle.plugin.rix",
      "src/runtime/refinement.js",
      "tests/cli/renderer-export.test.js",
      "tests/eval/certified-approximations.test.js",
      "tests/eval/numerics-plugin.test.js",
      "tests/eval/oracle-plugin.test.js"
    ],
    "message": "Propagate unresolved refinement, preserve resolution floors and refresh portable assets"
  },
  "rix-nb": {
    "repo": "ratmath/rix-weave",
    "base": "5f54d17a6f0a41f9defdeed50c1a14f28b270027",
    "target": "d4d2abaf4994dd1cf2a26a7158973c59298d5d66",
    "main": "d4d2abaf4994dd1cf2a26a7158973c59298d5d66",
    "files": [
      ".bun-version",
      "package.json",
      "vite.browser.config.js",
      "vite.config.js",
      "vite.live.config.js",
      "vite.shared.js"
    ],
    "message": "Align the supported Bun version with the workspace"
  },
  "julia-port": {
    "repo": "ratmath/RatMathCore.jl",
    "base": "878878f73e38f4d7e61585ebc13d7865e18152ca",
    "target": "878878f73e38f4d7e61585ebc13d7865e18152ca",
    "main": "878878f73e38f4d7e61585ebc13d7865e18152ca"
  },
  "shelf/analytic": {
    "repo": "ratmath/analytic",
    "base": "0c40716de910c48866a3bd025f6cc0638288d50d",
    "target": "0c40716de910c48866a3bd025f6cc0638288d50d",
    "main": "0c40716de910c48866a3bd025f6cc0638288d50d",
    "files": [
      "README.md",
      "src/diffeq.js",
      "src/elementary.js",
      "src/epsilon.js",
      "src/ieval.js",
      "src/interval.js",
      "src/model.js",
      "src/rpoly.js",
      "src/sequences.js",
      "tests/analysis-certificates.test.js"
    ],
    "message": "Validate sequence and interval certificates across the full domain"
  },
  "shelf/linalg": {
    "repo": "ratmath/linalg",
    "base": "22143959952dd28109007000ae72a259bbc348ec",
    "target": "22143959952dd28109007000ae72a259bbc348ec",
    "main": "22143959952dd28109007000ae72a259bbc348ec",
    "files": [
      "src/ops2.js",
      "tests/more.test.js"
    ],
    "message": "Prevent integer truncation in matrix powers"
  },
  "shelf/algebraic": {
    "repo": "ratmath/algebraic",
    "base": "7bfe142c86454052ffe6a47e3da018b0ef185724",
    "target": "7bfe142c86454052ffe6a47e3da018b0ef185724",
    "main": "7bfe142c86454052ffe6a47e3da018b0ef185724",
    "files": [
      "README.md",
      "index.d.ts",
      "src/arith.js",
      "src/numberfield.js",
      "src/q.js",
      "tests/power-boundaries.test.js"
    ],
    "message": "Check exact exponents and preserve parity for large powers"
  },
  "shelf/graphics": {
    "repo": "ratmath/graphics",
    "base": "17574e9cad9a890d5334d05d96fdaa5f9807bf7d",
    "target": "17574e9cad9a890d5334d05d96fdaa5f9807bf7d",
    "main": "17574e9cad9a890d5334d05d96fdaa5f9807bf7d"
  },
  "shelf/structures": {
    "repo": "ratmath/structures",
    "base": "3416d7f8a35d3c6cc9f36d8ecb62d37506629fc7",
    "target": "3416d7f8a35d3c6cc9f36d8ecb62d37506629fc7",
    "main": "3416d7f8a35d3c6cc9f36d8ecb62d37506629fc7",
    "files": [
      "src/ideal.js",
      "src/monomial.js",
      "src/mpoly.js",
      "src/radicals.js",
      "src/rings.js",
      "tests/power-boundaries.test.js"
    ],
    "message": "Validate powers and monomial degrees without 32-bit truncation"
  },
  "shelf/symbolic": {
    "repo": "ratmath/symbolic",
    "base": "4a27eee97ae1eae43b4a032348de2f6191061356",
    "target": "4a27eee97ae1eae43b4a032348de2f6191061356",
    "main": "4a27eee97ae1eae43b4a032348de2f6191061356",
    "files": [
      "README.md",
      "src/solve.js",
      "tests/solve.test.js"
    ],
    "message": "Check original domains and algebraic boundaries when solving"
  },
  "shelf/complex": {
    "repo": "ratmath/complex",
    "base": "21f2a224887c96fdfe3f190a6cefe7b33ae4c980",
    "target": "21f2a224887c96fdfe3f190a6cefe7b33ae4c980",
    "main": "21f2a224887c96fdfe3f190a6cefe7b33ae4c980",
    "files": [
      "src/cayley.js",
      "src/complex.js",
      "src/enclosure.js",
      "src/functions.js",
      "src/taylor.js",
      "tests/power-boundaries.test.js"
    ],
    "message": "Handle large integer powers and reject unsupported truncation orders"
  },
  "shelf/discrete": {
    "repo": "ratmath/discrete",
    "base": "67a5bc84f9170d1ac6254044306adc242aee2264",
    "target": "67a5bc84f9170d1ac6254044306adc242aee2264",
    "main": "67a5bc84f9170d1ac6254044306adc242aee2264",
    "files": [
      "src/codes.js",
      "src/series.js",
      "src/spectra.js",
      "tests/power-boundaries.test.js"
    ],
    "message": "Guard series, code and spectrum power boundaries"
  },
  "shelf/stats": {
    "repo": "ratmath/stats",
    "base": "3e89e982d55813da52ecf89ed5678100f3cd8bab",
    "target": "3e89e982d55813da52ecf89ed5678100f3cd8bab",
    "main": "3e89e982d55813da52ecf89ed5678100f3cd8bab",
    "files": [
      "README.md",
      "src/finite.js",
      "src/markov.js",
      "src/rank.js",
      "tests/exact.test.js"
    ],
    "message": "Preserve typed finite outcomes and validate exact counts"
  },
  "shelf/numtheory": {
    "repo": "ratmath/numtheory",
    "base": "c54c24ec761074841fda7752f75ae20063d9dfd3",
    "target": "c54c24ec761074841fda7752f75ae20063d9dfd3",
    "main": "c54c24ec761074841fda7752f75ae20063d9dfd3",
    "files": [
      "src/order.js"
    ],
    "message": "Preserve integer parity in order computations"
  },
  "shelf/logic": {
    "repo": "ratmath/logic",
    "base": "8ded490e1af703df95ce06bff2452052ecd68a54",
    "target": "8ded490e1af703df95ce06bff2452052ecd68a54",
    "main": "8ded490e1af703df95ce06bff2452052ecd68a54"
  },
  "shelf/chaos": {
    "repo": "ratmath/chaos",
    "base": "8b5ab1c47ded55da663da42c09055ed2b8cb07e5",
    "target": "8b5ab1c47ded55da663da42c09055ed2b8cb07e5",
    "main": "8b5ab1c47ded55da663da42c09055ed2b8cb07e5"
  },
  "shelf/geo": {
    "repo": "ratmath/geo",
    "base": "68b06bf99f91148098d41a55aa9f6cda6f2a50f6",
    "target": "68b06bf99f91148098d41a55aa9f6cda6f2a50f6",
    "main": "68b06bf99f91148098d41a55aa9f6cda6f2a50f6"
  },
  "shelf/finance": {
    "repo": "ratmath/finance",
    "base": "acd470adf5c4508ba469f03a1e13a47fbf9dacae",
    "target": "acd470adf5c4508ba469f03a1e13a47fbf9dacae",
    "main": "acd470adf5c4508ba469f03a1e13a47fbf9dacae",
    "files": [
      "README.md",
      "index.d.ts",
      "src/loans.js",
      "src/money.js",
      "tests/loans.test.js"
    ],
    "message": "Distinguish exact scalar payments from installment schedules"
  },
  "shelf/ratmath": {
    "repo": "ratmath/shelf",
    "base": "a38c20d6128dae4a46f6ece1c276919835d14259",
    "target": "37a4e8377d48af5fd4a7d3e2d77e4942da73dae8",
    "main": "37a4e8377d48af5fd4a7d3e2d77e4942da73dae8",
    "files": [
      "course-guide/qa-core-0.12.md",
      "course-guide/ranges/findings-bun.json",
      "course-guide/ranges/findings-node.json",
      "course-guide/ranges/findings.js",
      "course-test/02-grades-3-5.js",
      "course-test/06-algebra-1.js",
      "course-test/07-geometry.js",
      "course-test/08-algebra-2.js",
      "course-test/09-precalculus.js",
      "course-test/11-calculus-1.js",
      "course-test/12-calculus-2.js",
      "course-test/13-calculus-3.js",
      "course-test/14-linear-algebra.js",
      "course-test/16-discrete-mathematics.js",
      "course-test/17-probability.js",
      "course-test/28-college-geometry.js",
      "course-test/31-logic.js",
      "course-test/35-pde.js",
      "course-test/37-optimisation.js",
      "course-test/intro.html",
      "course-test/lib.js",
      "docs/course-guide/algebra-1.html",
      "docs/course-guide/calculus-1.html",
      "docs/course-guide/college-geometry.html",
      "docs/course-guide/discrete-mathematics.html",
      "docs/course-guide/financial-math.html",
      "docs/course-guide/game-theory.html",
      "docs/course-guide/geometry.html",
      "docs/course-guide/grade-6.html",
      "docs/course-guide/grade-7.html",
      "docs/course-guide/grades-k-2.html",
      "docs/course-guide/graph-theory.html",
      "docs/course-guide/index.html",
      "docs/course-guide/logic.html",
      "docs/course-guide/numerical-analysis.html",
      "docs/course-guide/optimisation.html",
      "docs/course-guide/probability.html",
      "docs/course-guide/real-analysis.html",
      "docs/course-guide/statistics-high-school.html",
      "docs/course-guide/statistics.html",
      "docs/course-guide/theory-of-computation.html",
      "docs/course-test/algebra-1-answers.html",
      "docs/course-test/algebra-1-ratmath.html",
      "docs/course-test/calculus-1-ratmath.html",
      "docs/course-test/college-geometry-ratmath.html",
      "docs/course-test/discrete-mathematics-ratmath.html",
      "docs/course-test/findings.html",
      "docs/course-test/geometry-ratmath.html",
      "docs/course-test/index.html",
      "docs/course-test/logic-ratmath.html",
      "docs/course-test/optimisation-ratmath.html",
      "docs/course-test/pde-ratmath.html",
      "scripts/build-course-tests.js",
      "scripts/check-course-range-findings.js",
      "scripts/course-examples.js",
      "tests/course-checks.test.js"
    ],
    "message": "Require affirmative course checks and refresh mathematical examples and results"
  },
  "rix-bridge": {
    "repo": "ratmath/rix-bridge",
    "base": "883f031c24e352715ee688507868cddb12eacb4a",
    "target": "160a69fcebd2568e89a064f397db207f7ae1d04b",
    "main": "160a69fcebd2568e89a064f397db207f7ae1d04b",
    "files": [
      "index.js",
      "scripts/generate.js",
      "src/curated/algebraic.js",
      "src/curated/analytic.js",
      "src/curated/linalg.js",
      "src/host.js",
      "src/library.js",
      "src/manifest/algebraic.json",
      "src/manifest/numtheory.json",
      "src/manifest/structures.json",
      "src/reals.js",
      "tests/precision.test.js"
    ],
    "message": "Check precision and integer conversions, guard Core identity and refresh manifests"
  }
};
const paths = Object.keys(plan), subs = paths.filter(k => k !== '.');
const bridge = 'rix-bridge', shelf = 'shelf/ratmath';
const orig = k => join(root, k);
const tmp = join(root, 'tmp'), zip = join(tmp, 'tighten-20261212', 'RatMath-correctness-patches.zip');
const requireTrue = (ok, why) => { if (!ok) throw new Error(why); };
const split = s => s.split('\0').filter(Boolean);
const same = (a,b) => a.length === b.length && a.every(x => b.includes(x));
const sha = x => createHash('sha256').update(x).digest('hex');
function run(dir, program, args, options={}) {
  const p = spawnSync(program, args, { cwd:dir, encoding:'buffer', maxBuffer:256*1024*1024,
    env:{...process.env, TMPDIR:tmp, ...options.env}, input:options.input,
    stdio:options.live?'inherit':['pipe','pipe','pipe'] });
  if (p.error) throw p.error;
  if (!(options.codes || [0]).includes(p.status))
    throw new Error(dir+' — '+program+' '+args.slice(0,6).join(' ')+' failed\n'+(p.stderr||'').toString().slice(-1500));
  return options.live ? '' : options.bytes ? p.stdout : p.stdout.toString().trimEnd();
}
function git(dir,args,opts) {
  return run(dir,'git',['-c','submodule.recurse=false', ...args],opts);
}
const gitHead = dir => git(dir,['rev-parse','HEAD']);
const blob = (dir,rev,f) => git(dir,['show',rev+':'+f],{bytes:true});
const altered = dir => [...split(git(dir,['diff','--ignore-submodules=all','--name-only','-z','HEAD'])),
  ...split(git(dir,['ls-files','--others','--exclude-standard','-z'])).filter(f=>path.basename(f)!=='.DS_Store')];
const url = k => 'git@github.com:'+plan[k].repo+'.git';
const label = k => k==='.'?'ratmath':k.replaceAll('/','-');
const files = k => plan[k].files || [];
function checkOriginal(k) {
  const here=orig(k);
  if(k===bridge) {
    requireTrue(!fs.existsSync(here) || !fs.readdirSync(here).length,'Bridge directory already occupied');
    return;
  }
  requireTrue(fs.realpathSync(git(here,['rev-parse','--show-toplevel']))===here,'Not a checkout: '+k);
  requireTrue(gitHead(here)===plan[k].base, 'Original HEAD changed in '+k);
  const branch=git(here,['branch','--show-current']);
  requireTrue(branch==='main'||(!branch&&k!=='.'),'Unexpected branch in '+k);
  requireTrue(!git(here,['diff','--cached','--name-only','--ignore-submodules=none']), 'Staged changes in '+k);
  const actual=altered(here);
  requireTrue(same(files(k),actual),'Unexpected edits in '+k+': '+JSON.stringify(actual));
  for (const f of files(k)) {
    const name=join(here,f);
    requireTrue(fs.lstatSync(name).isFile()&&fs.realpathSync(name)===name,'Unexpected file type: '+name);
  }
}
function loadPatches() {
  const listed=run(root,'unzip',['-Z1',zip]).split('\n').filter(f=>/\.(diff|patch)$/i.test(f));
  const result={};
  for(const member of listed) {
    requireTrue(/^[a-zA-Z0-9._/ -]+$/.test(member)&&!member.startsWith('-'),'Unexpected patch filename');
    const input=run(root,'unzip',['-p',zip,member],{bytes:true});
    const lines=split(git(root,['apply','--numstat','-z','-'],{input})).map(s=>s.split('\t').slice(2).join('\t'));
    const k=paths.find(k=>files(k).length&&same(lines,files(k)));
    if (k!==undefined) { requireTrue(!result[k],'Ambiguous patch for '+k); result[k]=input; }
  }
  for(const k of paths) if(files(k).length) requireTrue(result[k], 'Missing exact patch set for '+k);
  return result;
}
function verifyReviewed(k,dir,input,storage) {
  const opts={env:{GIT_INDEX_FILE:join(storage,label(k)+'-review.index')}};
  git(dir,['read-tree',plan[k].base],opts);
  git(dir,['apply','--cached','--whitespace=nowarn','-'],{...opts,input});
  for(const f of files(k)){
    const expected=git(dir,['rev-parse',':'+f],opts);
    const local=k===bridge?join(tmp,'tighten-20261212','final-bridge',f):join(orig(k),f);
    requireTrue(git(dir,['hash-object','--no-filters',local])===expected,'Edited since review: '+local);
    const content=git(dir,['show',':'+f],{...opts,bytes:true});
    const copy=join(storage,'reviewed',label(k),f);
    fs.mkdirSync(path.dirname(copy),{recursive:true}); fs.writeFileSync(copy,content);
  }
}


function prepare(k) {
  const dir=stage(k), p=plan[k];
  fs.mkdirSync(path.dirname(dir),{recursive:true});
  if(k===bridge) {
    git(root,['clone','-q','--no-checkout',url(k),dir]);
  } else {
    git(root,['clone','-q','--no-checkout','--shared',orig(k),dir]);
    git(dir,['remote','set-url','origin',url(k)]);
  }
  if(p.files || p.target!==p.base) {
    git(dir,['fetch','-q','--no-tags','origin','refs/heads/main']);
    requireTrue(git(dir,['rev-parse','FETCH_HEAD'])===p.main,'GitHub has moved in '+k);
  }
  git(dir,['merge-base','--is-ancestor',p.base,p.target]);
  git(dir,['checkout','--quiet','--detach',p.target]);
  if(p.files) verifyReviewed(k,dir,patches[k],storage);
}
function mergeFile(k,f) {
  const dir=stage(k), p=plan[k], dest=join(dir,f);
  const src=join(storage,'reviewed',label(k),f);
  const before=git(dir,['ls-tree',p.base,'--',f]), current=git(dir,['ls-tree',p.target,'--',f]);
  // Only use the prepared root patch on checkouts predating the bridge.
  if (k==='.'&&f==='patches/rix-bridge-0.2.0.patch') return;
  if (k===shelf && f.startsWith('docs/')) return; // Rebuilt below
  if (k==='rix' && /^(bin\/generated\/|plugins\/generated\/)/.test(f)) return;
  if (k==='rix-nb'&&f.startsWith('vite.')) {
    // Upstream has already removed the stale Core alias and deduplicates Core.
    const body=read(dest).toString();
    requireTrue(!body.includes('node_modules/@ratmath/core') && (f==='vite.shared.js'||body.includes('"@ratmath/core"')),f);
    return;
  }
  if(k==='rix'&&f==='tests/eval/numerics-plugin.test.js') {
    requireTrue(read(dest).toString().includes('createNodeHostAdapter()'),'Missing the isolated Float host');
    return;
  }
  if (k==='rix'&&f==='tests/cli/renderer-export.test.js') {
    const resolved=join(tmp,'tighten-20261212','v2','rix',f);
    const content=read(resolved);
    requireTrue(content.includes('polynomial-transparency.svg')&&content.includes('RMSE')&&content.includes('RSVG'),'Missing resolved SVG check');
    fs.writeFileSync(dest,content);return;
  }
  if(k==='rix'&&f==='package.json'){
    const meta=JSON.parse(read(dest));
    requireTrue(meta.version==='0.2.0' && meta.engines.bun==='>=1.4.2','Unexpected RiX package');
    return;
  }
  if(k==='.'&&f==='package.json'){
    const pkg=JSON.parse(read(src)), live=JSON.parse(read(dest));
    requireTrue(live.workspaces.includes(bridge),'Missing bridge workspace');
    pkg.workspaces=live.workspaces;
    fs.writeFileSync(dest,JSON.stringify(pkg,null,4)+'\n');
    return;
  }
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  if (before===current) fs.copyFileSync(src,dest);
  else if (!fs.existsSync(dest)||!read(src).equals(read(dest))) {
    requireTrue(before && current,'Overlapping addition or deletion in '+k+'/'+f);
    const baseFile=join(storage,'merge-base');
    fs.writeFileSync(baseFile,blob(dir,p.base,f));
    const merged=git(dir,['merge-file','-p',src,baseFile,dest],{bytes:true});
    fs.writeFileSync(dest,merged);
  }
}
function integrateBridge() {
  const dir=stage('.'), ci=join(dir,'.github/workflows/correctness.yml'), report=join(dir,'docs/correctness.md');
  const workflow=read(ci).toString().replace(/      # This older umbrella[\s\S]*?(?=      - name: Verify the portable runtime)/,
    '      - name: Check bridge generation against the exact subject declarations\n'+
    '        working-directory: rix-bridge\n'+
    '        run: bun run generate && git diff --exit-code -- src/manifest src/loaders.js plugins\n');
  requireTrue(!workflow.includes('patches/rix-bridge') && workflow.includes('working-directory: rix-bridge'), 'Workflow drift');
  fs.writeFileSync(ci,workflow);
  const reportText=read(report).toString()
    .replace('This is a working-tree report.', 'These results describe the original working tree before integration.')
    .replace('The remaining release work is to integrate the component changes into the published pins and run the host checks in CI.', 'This revision pins the integrated components. Browser acceptance must be checked separately.')
    .replace(/This umbrella predates the bridge submodule\.[\s\S]*?The bridge tests use/, 'This checkout pins the corrected bridge. The bridge tests use');
  requireTrue(!reportText.includes('patches/rix-bridge'), 'Bridge instructions changed');
  fs.writeFileSync(report,reportText);
}
function commit(k) {
  const dir=stage(k), p=plan[k], tracked=altered(dir);
  const allowed=f=>files(k).includes(f) || (k===shelf && /^docs\/course-(guide|test)\/[a-z0-9-]+\.html$/.test(f));
  const extra=tracked.filter(f=>!allowed(f));
  requireTrue(!extra.length,'Unexpected generated files in '+k+': '+extra.join(', '));
  const add=[...tracked];
  if(k==='.') add.push(...subs.filter(s=>gitHead(stage(s))!==git(dir,['rev-parse','HEAD:'+s])));
  if(add.length) {
    git(dir,['add','--',...add]);
    // Newly generated output can contain intentionally padded lines.
    git(dir,['diff','--cached','--stat'],{live:true});
    if(git(dir,['diff','--cached','--name-only']))git(dir,['commit','-q','-m',p.message]);
  }
  p.final=gitHead(dir);
  git(dir,['merge-base','--is-ancestor',p.target,p.final]);
}
function validateOriginal(k) {
  checkOriginal(k);
  for(const f of files(k)){
    const file=k===bridge?join(tmp,'tighten-20261212','final-bridge',f):join(orig(k),f);
    requireTrue(read(file).equals(read(join(storage,'reviewed',label(k),f))),'New changes since verification: '+file);
  }
}

function alignLock() {
  // The newer Shelf requires Core 0.12.1. It is already the workspace version.
  const name=join(stage('.'),'bun.lock'), lock=read(name).toString();
  const section=lock.indexOf('    "shelf/ratmath": {');
  const end=lock.indexOf('\n    },',section);
  requireTrue(section>0 && end>section,'Cannot find Shelf lock record');
  const block=lock.slice(section,end).replace('"@ratmath/core": "^0.12.0"','"@ratmath/core": "^0.12.1"');
  requireTrue(block.includes('"@ratmath/core": "^0.12.1"') && !lock.includes('"ratforge/@ratmath/core":'),'Unexpected dependency lock');
  fs.writeFileSync(name, lock.slice(0,section)+block+lock.slice(end));
}


function mainHead(k) {
  return git(stage(k),['ls-remote','--exit-code','origin','refs/heads/main']).split(/\s+/)[0];
}
function publish() {
  paths.forEach(validateOriginal);
  for(const k of changed) requireTrue(mainHead(k)===plan[k].main, 'Remote changed in '+k);
  for(const k of [...subs,'.']) {
    const p=plan[k];
    if (p.final===p.target) continue;
    requireTrue(p.target===p.main && mainHead(k)===p.main,'Unexpected upstream in '+k);
    console.log('Publishing '+p.repo+' at '+p.final);
    git(stage(k),['push','origin',p.final+':refs/heads/main'],{live:true});
    requireTrue(mainHead(k)===p.final,'Push could not be confirmed for '+k);
  }
}
function update(k) {
  const p=plan[k], dir=orig(k);
  if (k===bridge) {
    git(root,['submodule','update','--init','--checkout','--',bridge],{live:true});
  } else if(p.final!==p.base || files(k).length) {
    validateOriginal(k);
    if (files(k).length) {
      git(dir,['stash','push','--include-untracked','-m','RatMath before sync '+path.basename(storage),'--',...files(k)],{live:true});
      requireTrue(!altered(dir).length,'Unexpected unstashed changes in '+k);
    }
    git(dir,['merge','--ff-only',p.final],{live:true});
  }
  requireTrue(gitHead(dir)===p.final,'Could not align '+k);
}
function align() {
  paths.forEach(validateOriginal);
  // Check all fetches before touching an original working file.
  for (const k of paths) {
    if(k===bridge || plan[k].final===plan[k].base)continue;
    const p=plan[k], dir=orig(k);
    git(dir,['fetch','-q','--no-tags',url(k),'refs/heads/main']);
    requireTrue(git(dir,['rev-parse','FETCH_HEAD'])===p.main || git(dir,['rev-parse','FETCH_HEAD'])===p.final,'New upstream commit for '+k);
    git(dir,['merge-base','--is-ancestor',p.base,p.final]);
  }
  update('.');
  git(root,['submodule','sync','--','shelf/analytic']);
  for(const k of subs) update(k);
  for(const k of paths) {
    const dir=orig(k), p=plan[k];
    if(p.files||p.base!==p.final){
      git(dir,['fetch','--quiet','--no-tags','origin','refs/heads/main:refs/remotes/origin/main']);
      const upstream=git(dir,['rev-parse','refs/remotes/origin/main']);
      requireTrue(upstream===(p.files?p.final:p.main),'Different remote-tracking head in '+k);
    }
    requireTrue(!altered(dir).length,'Remaining working changes in '+k);
    if (k!=='.')requireTrue(git(root,['rev-parse','HEAD:'+k])===gitHead(dir),'Different submodule pin in '+k);
  }
  git(root,['status','--short','--branch'],{live:true});
  console.log('Verified '+plan['.'].final+' and '+subs.length+' submodule pins. Review backups preserved in '+storage);
}
function build() {
  const at=(k,cmd,...args)=>run(stage(k),cmd,args,{live:true,env:{RATMATH_ROOT:stage('.'),RATMATH_BRIDGE_DIR:stage(bridge)}});
  console.log('Preparing isolated checkouts under '+storage);
  for(const k of paths) {
    console.log('Checking '+k);
    prepare(k);
    for (const f of files(k)) mergeFile(k,f);
  }
  integrateBridge();
  alignLock();
  git(stage('rix-nb'),['submodule','update','--init','--','docshell'],{live:true});
  fs.mkdirSync(join(stage('.'),'tmp'),{recursive:true});
  at('.','bun','install','--frozen-lockfile');
  at('rix-nb','bun','install','--frozen-lockfile');
  at('rix','bun','run','build:package');
  at('rix','bun','run','check:package-assets');
  at(bridge,'bun','run','generate');
  for(const k of subs) {
    if (k===shelf)continue;
    if(plan[k].files)commit(k);
    else plan[k].final=plan[k].target;
  }
  at(shelf,'bun','scripts/build-course-tests.js','--strict');
  at(shelf,'node','scripts/build-course-guide.js');
  commit(shelf);
  commit('.');
  for(const k of subs) requireTrue(git(stage('.'),['rev-parse','HEAD:'+k])===plan[k].final,'Bad gitlink for '+k);
  fs.writeFileSync(join(storage,'commits.json'),JSON.stringify(plan,null,2)+'\n');
  at('.','bun','run','test:correctness');
  at('.','node','scripts/check-math.mjs');
  at('.','bun','run','test:binary64');
  at('.','bun','run','test:packed');
  at('rix','bun','test','tests/tools/package-smoke.test.js','tests/eval/numerics-plugin.test.js','tests/eval/certified-approximations.test.js','tests/eval/oracle-plugin.test.js','tests/cli/renderer-export.test.js');
  at(bridge,'bun','test');
  at('.','bun','run','test:short');
  for(const k of paths){
    requireTrue(gitHead(stage(k))===plan[k].final && !git(stage(k),['diff','--name-only','--ignore-submodules=none','HEAD']), 'Tracked edits during tests in '+k);
  }
  console.log('Isolated checks passed.');
}
const changed=paths.filter(k=>files(k).length);
let storage, patches;
function stage(k) {return join(storage,'workspace',k);}
function main(){
  requireTrue(['--apply','--check'].includes(process.argv[2])&&process.argv.length===3, 'Run at the RatMath root with --check or --apply');
  requireTrue(+process.versions.node.split('.')[0]>=22,'Use Node 22 or later');
  requireTrue(fs.existsSync(zip),'Missing '+zip);
  requireTrue(git(root,['remote','get-url','origin']).match(/github\.com[:/]ratmath\/ratmath(?:\.git)?$/),'Unexpected umbrella remote');
  requireTrue(fs.realpathSync(tmp)===tmp,'Unexpected tmp path');
  console.log('Review archive SHA256 '+sha(read(zip)));
  paths.forEach(checkOriginal);
  patches=loadPatches();
  storage=fs.mkdtempSync(join(tmp,'ratmath-publish-'));
  console.log('Original files and local Git history remain in place until all pushes are checked.');
  build();
  if(process.argv[2]==='--apply'){publish();align();}
  else console.log('Check only. No branches or original files changed.');
}
try{main();}catch(error){
  console.error('\nSync stopped: '+error.message);
  if(storage)console.error('Inspection directory: '+storage);
  process.exitCode=1;
}
