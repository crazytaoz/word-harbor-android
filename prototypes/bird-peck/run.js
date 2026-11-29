BirdPlay.mount(document.getElementById('forest'),{
  hidden:()=>document.hidden,effect:()=>{},celebrate:()=>{},
  next:()=>{document.getElementById('forest').dataset.complete='true';}
});
