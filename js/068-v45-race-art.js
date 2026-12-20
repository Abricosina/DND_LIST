
(function(){const artwork={
 'Ааракокра': 'images/races/f9461502be4023a4.webp',
 'Ведалкен': 'images/races/a3fa9f262a62a6ca.webp'
};
 for(const [race,src] of Object.entries(artwork)){EXT_ART[race+'_m']=src;EXT_ART[race+'_f']=src;}
 const before=v23ImageSet;
 v23ImageSet=function(race,group){if(artwork[race])return '<div class="ext-arts v23-arts"><div><img class="ext-art" src="'+artwork[race]+'" alt="Карандашный портрет расы '+race+' в полный рост" loading="lazy"></div></div>';return before(race,group);};
})();
