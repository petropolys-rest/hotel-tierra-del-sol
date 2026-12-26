// Video de Año Nuevo 2027: capas, tiempos y valores del video original. Tiempos en segundos.
const F30=1/30,C1=51*F30,C2=111*F30,GO=287*F30,FN=434*F30,SA=327*F30;
const PROYECTO={clave:'anio',nombre:'Año Nuevo 2027, Café Petropolys',comp:'Año Nuevo 2027 v2',escala:14.9,dura:FN,fps:30,datos:'1080 × 1920, 30 cuadros por segundo',
 tipos:{video:{k:'#2f97ff',t:'Video'},luz:{k:'#9a68ff',t:'Luces'},ajuste:{k:'#ff5a9e',t:'Ajuste'},texto:{k:'#ffcf33',t:'Texto'},forma:{k:'#ff8b1f',t:'Forma'},audio:{k:'#33a852',t:'Audio'}},
 material:[['n1','Números 2 y 0','video','1.7 s'],['n2','Números 2 y 7','video','2.0 s'],['n3','2027 completo','video','7.2 s'],['luces','Luces de fondo','luz','8.4 s'],['destellos','Destellos','luz','10.9 s'],['cierre','Logo Petropolys','video','4.9 s'],['comida','Comida dorada','video','2.5 s'],['viento','Viento','video','1.7 s'],['jazz','Jazz','audio','14.5 s'],['rafaga','Sonido de ráfaga','audio','14.5 s'],['texto','Texto nuevo','texto',''],['forma','Línea con puntos','forma',''],['ajuste','Capa de ajuste','ajuste','']],
 colores:{comida:'#ff8b1f',cierre:'#ff5a9e'},insignias:{n1:['30FPS'],n2:['30FPS'],n3:['30FPS'],luces:['30FPS'],destellos:['30FPS'],cierre:['30FPS'],comida:['30FPS'],viento:['30FPS'],jazz:['SYNC'],rafaga:['SYNC'],texto:['AI'],forma:['AI'],ajuste:['AI']},
 efectos:[['Desenfoque',[['Golpe','Radial Blur (Zoom)'],['','Fast Box Blur'],['','CC Force Motion Blur']]],['Texto',[['Subir','Text Animator: Position']]],['Estilizar',[['','Glow']]],['Distorsión',[['','Transform']]],['Color',[['','Curves']]]],
 cortos:{Golpe:'Radial Blur',Subir:'Position'}};
const CR='#faecd4',ORO=1,GI='italic 500',BI='800',PASOS=[
 {op:'capa',id:'n1',tipo:'video',src:'n1',nombre:'Números 2 y 0',a:0,b:C1,ver:[0,.6],h:'Agrega los números 2 y 0'},
 {op:'capa',id:'n2',tipo:'video',src:'n2',nombre:'Números 2 y 7',a:C1,b:C2,ver:[C1,2.3],h:'Agrega los números 2 y 7'},
 {op:'capa',id:'n3',tipo:'video',src:'n3',nombre:'2027 completo',a:C2,b:SA,ver:[C2,4.4],h:'Agrega el 2027 completo'},
 {op:'valor',id:'n3',vals:{escala:[100,86],posy:[0,-182.4]},en:6,ver:[6,6.4],h:'Achica y sube el 2027'},
 {op:'tiempo',id:'n1',ids:['n1','n2','n3'],pot:{n1:1.6,n2:1.6,n3:1.35},ver:[0,1.2],h:'Tiempo: entran rápido y frenan'},
 {op:'fx',id:'n2',ids:['n1','n2','n3'],tipo:'Golpe',ver:[1.45,2.1],h:'Radial Blur en los cortes'},
 {op:'capa',id:'bk',tipo:'luz',src:'luces',nombre:'Luces de fondo',a:0,b:SA,ver:[2.4,2.9],h:'Agrega las luces de fondo'},
 {op:'capa',id:'ds',tipo:'luz',src:'destellos',nombre:'Destellos',a:0,b:SA,ver:[2.6,3.1],h:'Agrega los destellos'},
 {op:'capa',id:'gu',tipo:'ajuste',nombre:'Color guinda del logo',a:0,b:SA,ver:[2.8,3.3],h:'Iguala el guinda con el del logo'},
 {op:'capa',id:'x1',tipo:'texto',lin:[['Gracias por acompañarnos',996,0],['un año más',1064,.12]],f:['italic 500',58,'Gelasio'],nombre:'Gracias por acompañarnos',a:4,b:SA,ver:[5,5.4],h:'Escribe «Gracias por acompañarnos»'},
 {op:'capa',id:'x2',tipo:'texto',oro:1,lin:[['Y este año también',1190,0],['tienen un lugar',1284,.14],['en nuestra mesa',1378,.28]],f:['800',86,'Bitter'],nombre:'Un lugar en nuestra mesa',a:5,b:SA,ver:[6.3,6.7],h:'Escribe «Un lugar en nuestra mesa»'},
 {op:'capa',id:'x3',tipo:'texto',lin:[['Feliz Año Nuevo',1520,0]],f:['italic 600',112,'Gelasio'],nombre:'Feliz Año Nuevo',a:6.34,b:SA,ver:[7.2,7.6],h:'Escribe «Feliz Año Nuevo»'},
 {op:'capa',id:'x4',tipo:'texto',lin:[['les desea',1634,0]],f:['italic 500',66,'Gelasio'],nombre:'les desea',a:7,b:SA,ver:[7.8,8.2],h:'Escribe «les desea»'},
 {op:'capa',id:'ra',tipo:'forma',nombre:'Línea con puntos',a:7.2,b:SA,ver:[8.2,8.6],h:'Agrega la línea con puntos del logo'},
 {op:'fx',id:'x2',ids:['x1','x2','x3','x4'],tipo:'Subir',prop:'sub',ver:[4.9,6],h:'Anima los cuatro textos'},
 {op:'llave',id:'ra',prop:'abre',kf:[[7.2,0],[7.8,100]],ver:[7.1,7.9],h:'Abre la línea desde el centro'},
 {op:'capa',id:'ci',tipo:'video',src:'cierre',nombre:'Logo Petropolys',a:GO,b:FN,ver:[10.6,11.8],h:'Agrega el cierre con el logo'},
 {op:'capa',id:'co',tipo:'video',src:'comida',nombre:'Comida dorada',a:GO,b:GO+75*F30,ver:[9.6,11],h:'Lanza la comida dorada'},
 {op:'capa',id:'vi',tipo:'video',src:'viento',nombre:'Viento',a:GO,b:GO+53*F30,ver:[9.7,10.8],h:'Agrega el viento'},
 {op:'capa',id:'ja',tipo:'audio',src:'jazz',nombre:'Jazz',a:0,b:FN,ver:[0,.4],h:'Agrega el jazz'},
 {op:'capa',id:'rf',tipo:'audio',src:'rafaga',nombre:'Sonido de ráfaga',a:9.6,b:FN,ver:[9.7,10.2],h:'Agrega el sonido de la ráfaga'},
 {op:'llave',id:'ja',prop:'vol',kf:[[9.75,100],[10.55,55],[11.4,100]],ver:[9.7,10.9],h:'Baja el jazz durante la ráfaga'}
];
