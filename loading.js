(function () {
  'use strict';
  var byId = function (id) { return document.getElementById(id); };
  var lang = 'ru', total = null, needed = null, lastStatus = '', lastFile = '', hasStatus = false;
  var dictionary = {
    ru: {topText:'ПОДКЛЮЧЕНИЕ К СЕРВЕРУ', statusLabel:'СТАТУС ПОДКЛЮЧЕНИЯ', mapLabel:'КАРТА', slotsLabel:'МЕСТ НА СЕРВЕРЕ', modeLabel:'РЕЖИМ', foot:'Не отключайтесь во время загрузки контента.', connecting:'Подключение…', waiting:'Ожидание данных сервера', files:'Файлы: ', ready:'Загрузка файлов завершена', remaining:'Осталось файлов: ', downloading:'Загрузка контента…', artwork:'Фон: '},
    en: {topText:'CONNECTING TO SERVER', statusLabel:'CONNECTION STATUS', mapLabel:'MAP', slotsLabel:'SERVER SLOTS', modeLabel:'GAMEMODE', foot:'Please stay connected while content is loading.', connecting:'Connecting…', waiting:'Waiting for server data', files:'Files: ', ready:'File downloads complete', remaining:'Files remaining: ', downloading:'Downloading content…', artwork:'Artwork: '}
  };
  var statusTranslations = {'starting lua...':'Запуск Lua…','starting lua':'Запуск Lua…','sending client info...':'Отправка данных клиента…','sending client info':'Отправка данных клиента…','retrieving server info...':'Получение информации о сервере…','receiving server info...':'Получение информации о сервере…','connecting...':'Подключение…','downloading...':'Загрузка контента…','requesting lua files...':'Запрос Lua-файлов…','workshop complete':'Загрузка Workshop завершена'};
  function text(id, value) { byId(id).textContent = String(value); }
  function tr(key) { return dictionary[lang][key]; }
  function number(value) { if(value === null || value === '' || typeof value === 'undefined') return null; var n = Number(value); return isFinite(n) && n >= 0 ? Math.floor(n) : null; }
  function progress() {
    var known = total !== null && total > 0 && needed !== null;
    var complete = total === 0 && needed === 0;
    var count = known ? Math.max(0, Math.min(total, total-needed)) : 0;
    var pct = known ? Math.floor(100*count/total) : (complete ? 100 : null);
    var track = byId('progress');
    track.className = 'track' + (pct === null ? ' indeterminate' : '');
    byId('fill').style.width = (pct === null ? 0 : pct) + '%';
    text('percent', pct === null ? '--%' : pct+'%');
    if(pct === null) track.removeAttribute('aria-valuenow'); else track.setAttribute('aria-valuenow', pct);
    text('fileCount', known ? tr('files')+count+' / '+total : (complete ? tr('ready') : (needed !== null ? tr('remaining')+needed : tr('waiting'))));
    text('fileName', (needed === 0) ? '' : lastFile);
  }
  function showStatus() { var value = lastStatus || tr(lastFile && needed !== 0 ? 'downloading' : 'connecting'); if(lang === 'ru') value = statusTranslations[value.toLowerCase()] || value; text('status',value); }
  function applyLanguage(value) { lang = value === 'ru' ? 'ru' : 'en'; document.documentElement.lang = lang; var ids = ['topText','statusLabel','mapLabel','slotsLabel','modeLabel','foot']; for(var i=0;i<ids.length;i++) text(ids[i],tr(ids[i])); showStatus(); progress(); updateCredit(); }
  window.GameDetails = function(servername,serverurl,mapname,maxplayers,steamid,gamemode,volume,language) {
    if(language) applyLanguage(String(language).toLowerCase().split(/[-_]/)[0]);
    if(servername) text('serverName',servername); if(mapname) text('mapName',mapname); var max=number(maxplayers); if(max !== null && max > 0) text('slots',max);
    if(gamemode && String(gamemode).toLowerCase() !== 'fazbearshunt') text('mode',gamemode);
  };
  window.SetFilesTotal = function(value) { total=number(value); progress(); };
  window.SetFilesNeeded = function(value) { needed=number(value); progress(); };
  window.DownloadingFile = function(value) { lastFile=String(value || ''); if(!hasStatus) showStatus(); progress(); };
  window.SetStatusChanged = function(value) { lastStatus=String(value || ''); hasStatus=!!lastStatus; showStatus(); };
  var files=(window.FH_BACKGROUNDS || []).slice(), current='', active=-1, layers=[byId('bgA'),byId('bgB')], timer=null;
  for(var i=files.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)), tmp=files[i]; files[i]=files[j]; files[j]=tmp; }
  var cursor=0;
  function updateCredit() { var match=current.match(/_by_(.+)\.jpg$/i); text('bgCredit',match ? tr('artwork')+match[1].replace(/_/g,' ') : ''); }
  function nextBackground() {
    if(!files.length) return;
    if(cursor>=files.length) cursor=0;
    var filename=files[cursor], path='assets/backgrounds/'+encodeURIComponent(filename), img=new Image();
    img.onload=function() { var next=active===0?1:0; layers[next].style.backgroundImage='url("'+path+'")'; if(active>=0) layers[active].className='background'; layers[next].className='background visible'; active=next; current=filename; cursor++; updateCredit(); timer=setTimeout(nextBackground,14000); };
    img.onerror=function() { files.splice(cursor,1); timer=setTimeout(nextBackground,100); }; img.src=path;
  }
  progress(); nextBackground();
  if(/(?:\?|&)preview=1(?:&|$)/.test(window.location.search)) { window.GameDetails("Fazbear's Hunt | RU",'', 'gm_fazbear_demo',32,'','fazbearshunt',0,'ru'); window.SetFilesTotal(240); window.SetFilesNeeded(89); window.SetStatusChanged('Загрузка контента…'); window.DownloadingFile('materials/fazbear/example.vtf'); }
}());
