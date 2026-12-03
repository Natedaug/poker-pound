/* ===== v18: foosball — real table order (from my goal: my 1, my 2, his 3, my 5, his 5, my 3, his 2, his 1) ===== */
FB_ROWS.length=0;[[30,1,0],[95,2,0],[160,3,1],[225,5,0],[295,5,1],[360,3,0],[425,2,1],[490,1,1]].forEach(a=>FB_ROWS.push({y:a[0],n:a[1],own:a[2]}));
