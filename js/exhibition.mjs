// File stems, not directory order, identify the photographs. The opening
// seven are hung in the home gallery; the second is the viewfinder match.
export const hanging = [
  ['IMG_8507','coast','云隙','Between clouds'],
  ['IMG_5069','coast','海边暮色','Seaside dusk','Dusk'],
  ['IMG_6443','city','海上的灯','A light on the water'],
  ['IMG_3898','coast','晴空与棕榈','Sky and palms','Palm'],
  ['IMG_3045','coast','海岸漫步','Coastal walk','Coast'],
  ['IMG_7422','life','偶遇小伙伴','A friendly encounter','Dog'],
  ['IMG_6958','life','树影之间','Among the trees','Trees'],
  ['1000040317','life','落花与倒影','Fallen flowers'],
  ['1000040321','life','草地上的猫','Cat on the lawn'],
  ['IMG_7292','life','回望','Looking back'],
  ['IMG_6951','life','海边的点心','A seaside picnic'],
  ['1000040336','life','脚步','Footsteps'],
  ['1000040324','life','球场的灯','Under the floodlights'],
  ['1000040315','city','林荫小径','A shaded path'],
  ['1000040335','city','街角的树','At the corner'],
  ['1000040319','city','抬头见蓝','Looking up'],
  ['1000040327','city','向上','Stairs to the sky'],
  ['1000040318','city','雾中楼宇','Tower in the mist'],
  ['1000040332','city','一线天','A sliver of sky'],
  ['1000040325','city','窗外的黄昏','Dusk outside'],
  ['1000040334','city','楼间晚霞','Afterglow between towers'],
  ['1000040333','city','蓝调时分','Blue hour'],
  ['1000040316','city','暮色双帆','Twin sails at dusk'],
  ['IMG_6825','city','轨道尽头','End of the tracks'],
  ['1000040337','city','沿途','In transit'],
  ['1000040338','city','逆光的树','Backlit branches'],
  ['IMG_8714','city','楼影与日光','Sunlight and shadows'],
  ['1000040329','life','穿过树梢','Through the treetops'],
  ['1000040328','life','树下晚晴','An evening clearing'],
  ['1000041037','life','草坪上的光','Light on the grass'],
  ['Snapseed','life','雨后彩虹','After the rain'],
  ['7CD650E5A1EAB187FB1FAFA272CC7822','life','月上林梢','Moon over the trees'],
  ['IMG_8510','coast','天光入海','Sky meets sea'],
];
// Public links and both galleries follow the negative, not its display order.
export const coastRoll = [
  {id:'lens-dusk',   stem:'IMG_5069',   horizon:.782, action:'gulls'},
  {id:'lens-blue',   stem:'1000040333', horizon:.673, action:'regatta'},
  {id:'lens-harbor', stem:'IMG_6443',   horizon:.624, action:'seaLights'},
];
export const onFilm = id => coastRoll.find(frame=>frame.id===id);
export const negative = stem => coastRoll.find(frame=>frame.stem===stem);
// A walk through a picture need not belong to the three coastal negatives.
export const catDoor={stem:'1000040321',id:'cat-print',label:'game.followCat'};
export const printDoor=stem=>stem===catDoor.stem?catDoor:negative(stem);
