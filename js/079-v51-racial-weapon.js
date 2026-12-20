
(function(){
 const PROF={"Гитъянки": ["shortsword", "longsword", "greatsword"], "Дварф (горный)": ["battleaxe", "handaxe", "light_hammer", "warhammer"], "Дварф (дуэргар)": ["battleaxe", "handaxe", "light_hammer", "warhammer"], "Дварф (холмовой)": ["battleaxe", "handaxe", "light_hammer", "warhammer"], "Дроу": ["shortsword", "rapier", "handcrossbow"], "Эльф (высший)": ["shortsword", "longsword", "shortbow", "longbow"], "Эльф (лесной)": ["shortsword", "longsword", "shortbow", "longbow"], "Эльф (морской)": ["spear", "trident", "lightcrossbow", "net"]};
 const old=vWeaponInfo;
 vWeaponInfo=function(x){const q=old(x);if(PROF[x.race]?.includes(q.w[0])&&!q.proficiency){q.proficiency=true;q.sources.push('Расовое владение оружием');}return q};
})();
