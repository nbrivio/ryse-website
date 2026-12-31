/* Setzt .js und nimmt es wieder weg, falls das Hauptskript sich nicht meldet. */
(function(d){var h=d.documentElement;h.classList.add('js');
addEventListener('load',function(){setTimeout(function(){if(!window.__ryse)h.classList.remove('js')},1500)})})(document);
