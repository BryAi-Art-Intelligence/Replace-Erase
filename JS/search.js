/* CLOSE SEARCH KEYBOARD ON RETURN */

document.addEventListener('keydown', function(e){

  const search = document.getElementById('codeSearch');

  if(!search || document.activeElement !== search) return;

  if(e.key === 'Enter' || e.keyCode === 13){

    e.preventDefault();
    search.blur();

  }

}, true);
