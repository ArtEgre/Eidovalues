/* Display-only localization. IDs, scores, share codes and user-entered names remain unchanged. */
const HVLocale = (() => {
    const languages = { en:'English', uk:'Українська', ru:'Русский', de:'Deutsch', es:'Español', fi:'Suomi', sq:'Shqip' };
    let lang='en';
    try { const saved=localStorage.getItem('hv_lang') || localStorage.getItem('nv_lang'); if (Object.hasOwn(languages,saved)) lang=saved; } catch(e) {}
    const data=typeof HV_LOCALE_DATA!=='undefined' ? HV_LOCALE_DATA[lang] || {} : {};
    const extraLabels = {
        uk: {"Leans Opposite": "Скоріше протилежне", "Neutral/Ambivalent": "Нейтральне/неоднозначне", "Leans Match": "Скоріше відповідає", "Matches": "Відповідає", "Highly Opposite": "Цілком протилежне", "Matches Highly": "Повністю відповідає", "A political values quiz across 12 categories.": "Тест політичних цінностей у 12 категоріях."},
        ru: {"Leans Opposite": "Скорее противоположно", "Neutral/Ambivalent": "Нейтрально/двояко", "Leans Match": "Скорее совпадает", "Matches": "Совпадает", "Highly Opposite": "Полностью противоположно", "Matches Highly": "Полностью совпадает", "A political values quiz across 12 categories.": "Тест политических ценностей по 12 категориям."},
        de: {"Leans Opposite": "Eher gegensätzlich", "Neutral/Ambivalent": "Neutral/ambivalent", "Leans Match": "Eher passend", "Matches": "Passt", "Highly Opposite": "Völlig gegensätzlich", "Matches Highly": "Passt sehr gut", "A political values quiz across 12 categories.": "Ein Quiz zu politischen Werten in 12 Kategorien."},
        es: {"Leans Opposite": "Más bien opuesto", "Neutral/Ambivalent": "Neutral/ambivalente", "Leans Match": "Más bien afín", "Matches": "Coincide", "Highly Opposite": "Totalmente opuesto", "Matches Highly": "Coincide mucho", "A political values quiz across 12 categories.": "Un cuestionario de valores políticos en 12 categorías."},
        fi: {"Leans Opposite": "Jokseenkin vastakkainen", "Neutral/Ambivalent": "Neutraali/ristiriitainen", "Leans Match": "Jokseenkin sopiva", "Matches": "Sopii", "Highly Opposite": "Täysin vastakkainen", "Matches Highly": "Sopii erittäin hyvin", "A political values quiz across 12 categories.": "Poliittisten arvojen testi 12 kategoriassa."},
        sq: {"Leans Opposite": "Anon nga e kundërta", "Neutral/Ambivalent": "Neutral/ambivalent", "Leans Match": "Anon nga përputhja", "Matches": "Përputhet", "Highly Opposite": "Plotësisht e kundërt", "Matches Highly": "Përputhet shumë", "A political values quiz across 12 categories.": "Një test i vlerave politike në 12 kategori."}
    };
    const t = text => typeof text==='string' ? data.ui?.[text] || extraLabels[lang]?.[text] || text : text;
    const value=(category,id,fallback)=>data.values?.[id] || fallback || id;
    const category=(id,fallback)=>data.categories?.[id] || fallback || id;
    const ideology=name=>data.ideologies?.[name] || name;
    const group=name=>data.groups?.[name] || name;
    const description=(id,english)=>data.descriptions?.[id] || english;
    const question=text=>data.questions?.[text] || text;
    const notice='Some new questions, descriptions and advanced tools remain in English; unchanged source translations are used where available.';
    function switcher(){
        const label=document.createElement('label');
        label.className='hv-language-control';
        const title=document.createElement('span'); title.className='hv-language-label'; title.textContent=t('Language');
        const select=document.createElement('select'); select.id='hv-language'; select.setAttribute('aria-label',t('Language'));
        Object.entries(languages).forEach(([code,name])=>{const option=document.createElement('option');option.value=code;option.textContent=name;option.lang=code;select.appendChild(option);});
        select.value=lang;
        select.addEventListener('change',()=>{try{localStorage.setItem('hv_lang',select.value);}catch(e){select.value=lang;return;}location.reload();});
        label.append(title,select); return label;
    }
    function translate(root=document){
        if(lang==='en')return;
        // Exact text on interface elements only. Never translate user input, saved names, scores or data IDs.
        const selectors='button, summary, .quiz-results-nav a, .quiz-navigation a, #empty-results, .hv-basis, .hv-stance-note, .hv-locale-note, .intro-text, .share-note, .hv-nav a, .hv-search-text, .result-text, .home-footer a, .discover-card h3, .discover-link, .home-actions a, label, legend, option, h1, h2, #question, #saved-profiles-title, #profiles-status, #original-work-sign';
        const elements=[];
        if(root.nodeType===1&&root.matches(selectors))elements.push(root);
        if(root.querySelectorAll)elements.push(...root.querySelectorAll(selectors));
        elements.forEach(el=>{
            if(el.closest('#saved-profiles-list') && !el.matches('button'))return;
            if(el.closest('svg, .hv-language-control, [data-name]') || el.matches('option') && el.closest('#ideology-list'))return;
            for(const node of el.childNodes){if(node.nodeType!==3)continue;const raw=node.textContent, key=raw.trim();const replacement=t(key);if(key&&replacement!==key)node.textContent=raw.replace(key,replacement);}
        });
        if(root.querySelectorAll)root.querySelectorAll('[aria-label], [title], [placeholder]').forEach(el=>{
            if(el.closest('.hv-language-control'))return;
            ['aria-label','title','placeholder'].forEach(attr=>{const key=el.getAttribute(attr);if(key&&t(key)!==key)el.setAttribute(attr,t(key));});
        });
    }
    function init(){
        document.documentElement.lang=lang;
        if(lang==='en')return;
        const main=document.querySelector('.main-container, main');
        if(main && !document.getElementById('hv-locale-note')){
            const note=document.createElement('p');note.className='hv-locale-note';note.id='hv-locale-note';note.textContent=t(notice);main.prepend(note);
        }
        translate(document);
        let pending=false;
        new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;translate(document);});}}).observe(document.body,{subtree:true,childList:true,characterData:true});
    }
    return {lang,languages,t,value,category,ideology,group,description,question,switcher,init};
})();
document.addEventListener('DOMContentLoaded',()=>HVLocale.init());
