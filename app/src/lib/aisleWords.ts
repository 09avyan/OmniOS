// Made by scripts/build-aisles.mjs from the item list; do not edit. Each line: aisle, then words; the first match wins.
// NAMES are whole names, looked up first.
export const NAMES = `atta-rice-dal,rice,peanuts,baking soda,kala namak rice
dairy-bread,egg,rusk,khari biscuit,britannia toastea,amul kool,cheese spread,tea cake,tofu,hot dog bun
chocolates,star,parle mango bite,cocoa powder,parle poppins,lollipop,jelly,pan pasand candy,pan pasand,chikki bar
beverages,horlicks,soda,complan,up,protinex,ensure,electral ors,thandai mix,mango pulp,aam ka pulp,fresh lassi glass,lassi khuli,pediasure,ensure diabetes care,sattu mix packet
cleaning,rin sabun,comfort conditioner,comfort,steel scrubber,odonil,godrej aer,hand sanitizer,sanitizer,mortein,odomos cream,odomos,baygon,toilet cake,steel wool scrubber,steel wool
personal-care,brush,parachute coconut oil,parachute tel,dabur red paste,navratna tel,pampers diaper,dabur amla tel,bajaj badam tel,sindoor,chameli tel
household,good knight,all out,mosquito coil,cotton wicks,batti,broom,jhadu,mop cloth,naphthalene balls,goli,polish,paper cups,scissors,tea strainer,chai chhanni,mosquito racket bat
fruit-veg,onion,potato,aloo,tomato,garlic,ginger,hari mirch,lemon,nimbu,coriander leaves,dhaniya patti,banana,apple,carrot,palak,mint,pudina,mango,orange,shimla mirch,methi,raw mango,amla,pomegranate,watermelon,pineapple,guava,kiwi,strawberry,baby corn,kachi haldi,ankurit moong,lychee,peeli shimla mirch,anjeer fresh
sugar-salt,jaggery,jaggery powder,nirma namak
spices,elaichi,imli,dried pomegranate seeds,anardana,kesar,til,flax seeds,alsi,chia seeds,sunflower seeds,surajmukhi beej,black salt,kala namak,tea masala,chai masala,poha masala,kokum,everest tea masala
snacks-biscuits,britannia,britannia jim jam,jim jam,papad,kaju katli,haldirams moong dal,fryums,mukhwas,amla candy,samosa,khaman dhokla ready,dhokla ready,urad papad,appalam
noodles-pasta,seviyan,custard powder,oats,muesli,baking powder,dry yeast,yeast,kelloggs muesli,instant poha mix,instant poha,bread crumbs,cake mix
dry-fruit,cashew,almond,badam,makhana,gola,rock sugar,mishri,pista
stationery,rubber,fevikwik,cello tape,tape,cello butterflow,chalk
pooja,ghee wicks,ghee batti,coconut,nariyal,sandalwood paste,phool,paan
baby,doodh ki bottle,lal tel,similac
frozen,magnum
health,face mask,mask,aloe vera juice,amla juice,giloy juice,soframycin skin cream
pet,dog biscuits
sauces,coconut milk,nariyal doodh,aam papad mango leather,aam papad,mapro fruit crush`
export const WORDS = `household,milton
personal-care,face,hair
baby,baby
sauces,pickle
personal-care,soap,shampoo
health,protein
personal-care,body
snacks-biscuits,chips
sauces,sauce
noodles-pasta,noodles
tea-coffee,tea
atta-rice-dal,basmati
pooja,agarbatti
stationery,pen
snacks-biscuits,cookies
dairy-bread,bread
snacks-biscuits,bikaji
pooja,dhoop
atta-rice-dal,flour
cleaning,cleaner
stationery,doms
beverages,drink
frozen,ice cream
spices,mdh
personal-care,toothpaste,mamaearth
dry-fruit,dates
cleaning,detergent
sauces,peanut butter
frozen,frozen
snacks-biscuits,namkeen,biscuits
spices,garam masala
pet,cat
personal-care,lip
oil-ghee,ghee
tea-coffee,coffee
snacks-biscuits,mixture
personal-care,perfume
pet,dog
snacks-biscuits,biscuit
personal-care,lipstick
dairy-bread,cake
personal-care,pads
atta-rice-dal,atta
spices,everest
sauces,achar
personal-care,deodorant
snacks-biscuits,bhujia
cleaning,dishwash
personal-care,nail
atta-rice-dal,masoor
pooja,pooja
noodles-pasta,ready
spices,badshah
atta-rice-dal,urad
sauces,ketchup
snacks-biscuits,balaji
spices,chilli powder
personal-care,sunscreen
noodles-pasta,soup
health,whey
spices,shan
oil-ghee,mustard oil
chocolates,cadbury
stationery,camlin
spices,chicken masala
noodles-pasta,pasta
personal-care,handwash
baby,pants
household,bulb
noodles-pasta,gits
snacks-biscuits,sev
personal-care,lotion
beverages,sharbat
snacks-biscuits,khakhra
dairy-bread,dahi
personal-care,deo
oil-ghee,sunflower oil
stationery,notebook
spices,sambar
sauces,jam,chutney
pooja,diya
atta-rice-dal,toor
tea-coffee,chai
dry-fruit,happilo
sauces,mayonnaise
cleaning,gala
personal-care,gillette
pooja,camphor
personal-care,kajal
stationery,pencil
household,plastic
atta-rice-dal,moong
personal-care,serum
household,mug
pooja,incense
snacks-biscuits,wafers
health,baidyanath
household,cooker
beverages,juice
household,battery
snacks-biscuits,lays
dry-fruit,nutraj
personal-care,ponds
atta-rice-dal,chawal
spices,mirch
personal-care,toothbrush
dairy-bread,curd
snacks-biscuits,act,chikki
dairy-bread,milky mist
atta-rice-dal,chana dal
household,mixer
cleaning,brite
oil-ghee,groundnut oil
dairy-bread,toned
spices,turmeric powder
noodles-pasta,vermicelli
household,fan
snacks-biscuits,ladoo,marie
personal-care,shower gel
spices,suhana
personal-care,beauty
dairy-bread,bun
health,creatine
household,gas
cleaning,matic
pooja,sambrani
oil-ghee,tel
stationery,book
atta-rice-dal,kabuli
personal-care,compact
household,cover
spices,cumin
tea-coffee,nescafe
personal-care,shaving
dry-fruit,raisins
household,cable,pipe
baby,cerelac
pooja,om shanthi
snacks-biscuits,papdi
beverages,paper boat
pet,pedigree
spices,seasoning
health,tablets
household,treo
atta-rice-dal,arhar
snacks-biscuits,chivda
frozen,havmor
snacks-biscuits,murukku
oil-ghee,olive oil
dairy-bread,yogurt
dry-fruit,almonds
sugar-salt,salt
sauces,vinegar
snacks-biscuits,barfi
atta-rice-dal,besan
spices,chaat masala,coriander
household,iron
personal-care,loreal
snacks-biscuits,boondi
health,kottakkal
frozen,mccain
household,plant
personal-care,talc
fruit-veg,gourd
cleaning,harpic
frozen,kwality walls
personal-care,sabun
atta-rice-dal,sooji
household,steel
personal-care,foundation
household,led
atta-rice-dal,lobia
snacks-biscuits,rasgulla
sauces,veeba
spices,zoff
snacks-biscuits,bingo,jabsons
spices,hing
noodles-pasta,mtr
atta-rice-dal,poha
health,relief
beverages,bisleri
atta-rice-dal,daliya
household,lunch
pooja,rangoli
spices,sakthi
household,wire,door
spices,eastern
personal-care,eyeliner,nivea
sauces,paste
oil-ghee,soyabean oil
beverages,squash
household,switch
dry-fruit,cashews
household,container
spices,dalchini
snacks-biscuits,kurkure
cleaning,spotzero
health,vicks
stationery,calculator
household,cell
health,churna
atta-rice-dal,masoori
personal-care,skin
noodles-pasta,batter
spices,biryani masala
tea-coffee,girnar
sugar-salt,gud
atta-rice-dal,maida
personal-care,makeup
cleaning,vim
household,candle
beverages,coconut water
fruit-veg,kela
pet,whiskas
household,aluminium
health,chyawanprash
oil-ghee,coconut oil
stationery,copy
dairy-bread,doodh
noodles-pasta,ramen
household,tap
pet,aquarium
spices,bhaji masala
dairy-bread,cow milk
snacks-biscuits,cracker
personal-care,garnier
health,gummies
snacks-biscuits,hide
dairy-bread,shrikhand
personal-care,socks
chocolates,alpenliebe
spices,black pepper,cardamom
personal-care,hand wash
baby,luvlap
spices,meat masala
beverages,tropicana
personal-care,beard
cleaning,fabric conditioner
personal-care,conditioner
beverages,fruit power
health,pudin
sauces,spread
spices,vrd
snacks-biscuits,wafer
beverages,cola
personal-care,colgate
snacks-biscuits,gathiya
household,hook
health,isabgol
chocolates,kitkat
spices,rasam
pooja,samagri
personal-care,aloe
pet,bird
tea-coffee,brooke
personal-care,glow
atta-rice-dal,dalia
spices,dhani
household,engine
health,hajmola
personal-care,mascara
snacks-biscuits,monaco
dry-fruit,pistachios
pooja,puja
household,plate
oil-ghee,sesame oil
frozen,sumeru
household,valve
noodles-pasta,bagrrys
snacks-biscuits,chiwda
personal-care,concealer
baby,diapers
pet,adult
spices,kbm
household,kettle
sauces,mayo
cleaning,phenyl
pet,puppy
beverages,rasna
dry-fruit,raw makhana
personal-care,razor
fruit-veg,angoor
snacks-biscuits,bhel,crisps
beverages,drinking water
frozen,godrej yummiez
spices,goldiee
household,lock,mobile
chocolates,snickers
atta-rice-dal,soya chunks
household,torch
oil-ghee,vanaspati
health,vati
household,wall
dairy-bread,buttermilk
snacks-biscuits,chakli
personal-care,kanti
pooja,kumkum
snacks-biscuits,mcvities
health,ors
snacks-biscuits,puffs
chocolates,pulse
spices,rajesh
dairy-bread,cheese slices
atta-rice-dal,chitra
personal-care,facewash
cleaning,floor
snacks-biscuits,good day
pooja,mala
stationery,marker
household,cello
chocolates,milkybar
snacks-biscuits,moms magic
personal-care,mouthwash
spices,saunf
cleaning,rin
atta-rice-dal,sattu
dairy-bread,aavin
cleaning,air freshener
stationery,fevicol
spices,ginger powder
personal-care,henna
stationery,highlighter,ink,kangaro
noodles-pasta,kitchens of
baby,lactogen
atta-rice-dal,millet
personal-care,nycil,pee
chocolates,perfetti
pooja,photo
sauces,pickles
household,rope
personal-care,whisper
dry-fruit,wonderland
noodles-pasta,yippee
health,bandage
personal-care,blush
household,boat
stationery,classmate
spices,curry masala
frozen,itc master
atta-rice-dal,kala chana
snacks-biscuits,mathri
personal-care,mehndi
noodles-pasta,quaker
sugar-salt,brown sugar
spices,sabji masala
frozen,safal
atta-rice-dal,semolina
snacks-biscuits,too
household,towel
dairy-bread,bakery
stationery,castell
personal-care,comb
spices,dhaniya
household,extension
chocolates,fabelle
household,helmet
snacks-biscuits,kachori
dry-fruit,kishmish
fruit-veg,kufri
frozen,kulfi
household,measuring
chocolates,melody,milk chocolate
beverages,pepsi
fruit-veg,pusa
oil-ghee,rice bran
noodles-pasta,rte
dairy-bread,sanchi
household,tawa
cleaning,tide
personal-care,vicco
noodles-pasta,bambino
cleaning,cleaning
pooja,cones
stationery,diary
snacks-biscuits,doritos
spices,eagle
personal-care,expert
snacks-biscuits,farsan
personal-care,fiama
dry-fruit,gond
chocolates,gum
household,induction
beverages,kinley
chocolates,kismi
snacks-biscuits,parle
dairy-bread,full
snacks-biscuits,masala papad
personal-care,moisturizer
household,light
personal-care,multani
household,padlock,plier
cleaning,pril
household,screwdriver
fruit-veg,seb
beverages,shake,tang
health,amrutanjan
dairy-bread,amul cheese
fruit-veg,ber
household,bowl
snacks-biscuits,britannia tiger
household,charger
stationery,chart
spices,chhole masala
cleaning,excel
baby,feeding bottle
pet,fish food
dairy-bread,gowardhan
fruit-veg,grapes
spices,kasuri methi
dry-fruit,king uncle
beverages,monster
baby,nan
snacks-biscuits,nutrichoice
health,shilajit
cleaning,vanish
beverages,afza
spices,amchur,chana masala
snacks-biscuits,chanachur
spices,chole masala
household,cricket
sauces,dabur honey
snacks-biscuits,dark fantasy
household,heater
spices,jeera powder
fruit-veg,kaddu
noodles-pasta,khana
spices,kitchen king
beverages,malas
health,multivitamin
snacks-biscuits,mysore pak
spices,paneer masala
personal-care,panty
stationery,register
household,sewing
sauces,sirka
dairy-bread,slim
household,spanner
personal-care,stayfree,talcum
household,umbrella
cleaning,ariel
household,bedsheet,beej
fruit-veg,pyaaz
spices,chukde
household,cling
noodles-pasta,dhokla
dairy-bread,eggs
stationery,envelope
household,geyser
health,glucometer
snacks-biscuits,haldiram
atta-rice-dal,moth
pet,hamster
cleaning,wheel
pooja,idol
sugar-salt,jaggery cubes
pooja,kapoor
sugar-salt,khand
fruit-veg,lettuce
health,lozenges
household,maker
dairy-bread,milkmaid
cleaning,mosquito
dairy-bread,muffin
household,pan
noodles-pasta,dosa
stationery,pilot
dairy-bread,pizza base
snacks-biscuits,popcorn
household,power bank
personal-care,rose water
noodles-pasta,saffola oats
atta-rice-dal,sonamasuri
stationery,stamp
beverages,sting
health,surgical
sauces,thokku
household,tissue
personal-care,facial
dairy-bread,verka
cleaning,washing
pooja,yantra
fruit-veg,amrood
household,badminton,bluetooth
cleaning,cockroach
health,crocin
sauces,dip
stationery,eraser
cleaning,exo
chocolates,ferrero rocher
stationery,file
beverages,gatorade
household,bolt
dry-fruit,giri
atta-rice-dal,gram
household,hanger
personal-care,indulekha
pooja,kalawa
noodles-pasta,kathi
dairy-bread,khoya
noodles-pasta,macaroni
beverages,maid
dairy-bread,mozzarella
dry-fruit,navguni
snacks-biscuits,nice
fruit-veg,phali
snacks-biscuits,pure magic
spices,sambhar masala
dairy-bread,sudha
chocolates,toblerone
household,tyre
cleaning,ujala
personal-care,vaseline
dairy-bread,whipping
chocolates,amul chocolate
household,anchor
health,ashwagandha,band aid
personal-care,blades
household,borosil
snacks-biscuits,chitale
spices,cinnamon
snacks-biscuits,crax
baby,diaper
cleaning,dish wash
dairy-bread,dodla
household,foil
beverages,frooti
snacks-biscuits,jamun tin
pooja,janeu
dry-fruit,kernels
personal-care,lux
noodles-pasta,maggi
dairy-bread,makkhan
atta-rice-dal,mangat
beverages,mirinda
frozen,nuggets
personal-care,off
household,paint
personal-care,primer
atta-rice-dal,red rice
dry-fruit,roasted salted
fruit-veg,saag
atta-rice-dal,sago
household,screws
fruit-veg,shak
stationery,sharpener
baby,stage
sugar-salt,sugar cubes
household,trolley,tupperware
health,volini
household,air
dairy-bread,amul butter
beverages,appy
pet,pet
household,mat
fruit-veg,arbi
spices,asafoetida
personal-care,biotique
household,blanket
oil-ghee,canola
atta-rice-dal,chickpeas
spices,chilli whole
health,dabur honitus
sugar-salt,dhampur
cleaning,domex
pet,drools
beverages,fanta
stationery,fevistik
atta-rice-dal,gehu
health,gelusil
fruit-veg,gobhi
snacks-biscuits,haldirams kaju
dry-fruit,anjeer
chocolates,hersheys kisses
atta-rice-dal,india gate
tea-coffee,india tulsi
noodles-pasta,instant mix
pooja,kalash
chocolates,lindt
snacks-biscuits,little hearts
chocolates,munch
spices,mustard seeds
fruit-veg,papaya
dairy-bread,pastry
household,peeler
noodles-pasta,priya instant
spices,puri masala,rai
atta-rice-dal,rice loose
cleaning,robin
personal-care,shoulders
spices,snapin
personal-care,sofy,sunsilk
household,thaili
health,thermometer
beverages,thums
household,toaster
sauces,tomato puree
household,airwick,asian
beverages,bailley
household,basket
health,betadine
snacks-biscuits,bihar,bounce
personal-care,bra
dairy-bread,brownie
household,bucket
cleaning,mop
dairy-bread,buffalo milk
pooja,chandan
noodles-pasta,chocos
personal-care,cleanser
household,clock
dry-fruit,cranberries
stationery,crayons
dairy-bread,dairy cheese
frozen,dairy day
household,drill,earphones
personal-care,fogg
spices,food colour
stationery,colour
dairy-bread,fresh cream
sauces,fruit syrup
dairy-bread,go cheese
baby,gripe
spices,haldi powder
snacks-biscuits,haldirams mini
household,hammer,hinge
frozen,kawan
household,lamp
spices,laung
dry-fruit,magaz
chocolates,mars
beverages,masala soda
atta-rice-dal,matta,mix dal
frozen,momos
fruit-veg,mooli
dairy-bread,nandini,lassi
household,glass
cleaning,odonil block
noodles-pasta,payasam
spices,peri masala
dry-fruit,pistachio
atta-rice-dal,ponni,quinoa
spices,rajma masala
pooja,rakhi
atta-rice-dal,samba
cleaning,sanitiser
stationery,school
sauces,shahad
beverages,shikanji,sparkling
stationery,stapler
fruit-veg,tamatar
health,vedaartha
personal-care,vest
atta-rice-dal,white peas
spices,ajinomoto
personal-care,amla oil
dairy-bread,amul paneer
fruit-veg,anar
dry-fruit,apricots
dairy-bread,bakers pride
spices,bay leaf
noodles-pasta,bhatura mix
snacks-biscuits,bikis,bourbon
beverages,bournvita
atta-rice-dal,broken wheat
tea-coffee,bru
household,carrom,cement
fruit-veg,chakotra
snacks-biscuits,chana jor,chipps
personal-care,closeup,cotton buds
household,dabba
dairy-bread,dairy paneer
household,dustbin
oil-ghee,edible oil
health,eno
dry-fruit,flavoured makhana
snacks-biscuits,mr makhana
household,football
beverages,fruit crush
pooja,ganga,gangajal
personal-care,wet
household,gloves
health,hamdard safi
atta-rice-dal,hara chana
fruit-veg,hara
personal-care,intimate
health,iodex
fruit-veg,jackfruit
oil-ghee,kachi ghani
fruit-veg,kand
dairy-bread,khari
atta-rice-dal,kidney beans
household,latch
beverages,limca
cleaning,lizol
beverages,maaza
sugar-salt,madhur
noodles-pasta,makhani
dairy-bread,malai paneer
spices,masala powder
atta-rice-dal,matar
spices,mixed herbs
beverages,mountain
pooja,murti
snacks-biscuits,nachos
fruit-veg,nashpati
spices,nutmeg
fruit-veg,papita
dairy-bread,parag
snacks-biscuits,peda
stationery,pens
household,polythene
spices,poppy
household,press
dry-fruit,pumpkin seeds
cleaning,spray black
beverages,sprite
sugar-salt,sulphurless
health,supplement
dry-fruit,tukda
dairy-bread,unsalted
atta-rice-dal,val
frozen,venkys
snacks-biscuits,waffy
noodles-pasta,wai
dairy-bread,warana
household,yonex,zip
personal-care,aftershave
spices,ajwain packet
snacks-biscuits,aloo papad
fruit-veg,amba haldi
beverages,aquafina
baby,avent
household,pump,bag
health,balm,bandages,becosules,benadryl
snacks-biscuits,bengal,bikanervala,bikano
sugar-salt,boora
health,boroplus antiseptic
personal-care,boroplus
chocolates,bournville
household,brake
personal-care,brief
fruit-veg,bunch,cabbage,capsicum
spices,catch masala
household,chain,chaku
snacks-biscuits,chana packet
sugar-salt,cheeni
fruit-veg,leaves
spices,fenugreek
dairy-bread,chhachh
pet,chidiya
fruit-veg,chikoo
noodles-pasta,china grass
fruit-veg,chow chow
chocolates,chuski
noodles-pasta,corn flakes
frozen,cornetto
snacks-biscuits,crackers
dairy-bread,croissant
snacks-biscuits,britannia treat
dairy-bread,dairy butter
personal-care,datun
spices,dhania
health,disprin
dairy-bread,dlecta
cleaning,duster
noodles-pasta,elements seeds
health,equal
personal-care,eyeshadow
spices,fennel
atta-rice-dal,flattened,fortune dal
dairy-bread,fresh pav
fruit-veg,gaddi
personal-care,gentle
stationery,geometry
oil-ghee,gingelly oil
chocolates,happydent
cleaning,henko
noodles-pasta,idli mix
household,insulation,pvc
spices,javitri
atta-rice-dal,jowar
health,kadha
spices,kapol
fruit-veg,keerai
personal-care,kesh
household,knife,cutter
fruit-veg,langda
stationery,lifafa
household,lighter
health,limcee
chocolates,lotte
dairy-bread,madhusudan
beverages,malt
personal-care,meswak
dry-fruit,mixed dry
fruit-veg,mosambi
noodles-pasta,muesli fruit
household,nails
beverages,nariyal pani
personal-care,navratna
cleaning,nirma
snacks-biscuits,nutri choice
spices,oregano
household,parda
sauces,patanjali honey
snacks-biscuits,pringles,puri kit
atta-rice-dal,puttu
household,rack
spices,ramdev masala
beverages,red bull
snacks-biscuits,rewdi
stationery,rubber band
pooja,sacred
noodles-pasta,saffola masala,samyang
fruit-veg,santra
dairy-bread,saras milk
spices,sds
personal-care,sensodyne
spices,shahi jeera
health,shelcal
snacks-biscuits,snack
health,strepsils
household,sutli
fruit-veg,tarbooz
beverages,tata gluco
frozen,tikki
pooja,upla
snacks-biscuits,agra
dry-fruit,akhrot
spices,anise
fruit-veg,baingan
household,basin,belan
snacks-biscuits,bhakarwadi
personal-care,bindi,blade
household,blender
dry-fruit,brazil
dairy-bread,britannia cheese
atta-rice-dal,brown chana
spices,byadgi
chocolates,center fresh
household,chappal
pet,chew
fruit-veg,chukandar
chocolates,chupa
health,digene
fruit-veg,dragon
dry-fruit,dried apricot
stationery,fevicryl
pooja,flower garland
snacks-biscuits,gajak
spices,garlic powder
atta-rice-dal,gi
fruit-veg,greens
snacks-biscuits,halwa
household,handle,hawkins
atta-rice-dal,idli rice
noodles-pasta,indomie
baby,infant
noodles-pasta,jamun mix
spices,kalonji
fruit-veg,kharbooja
chocolates,kinder joy
stationery,linc
cleaning,liquid refill
personal-care,lotus herbals
dairy-bread,low fat
household,machis
spices,misal masala
stationery,mouse
sauces,murabba
fruit-veg,gajar
atta-rice-dal,murmura
fruit-veg,pear
dairy-bread,rabri
household,rassi,rod
pooja,roli
household,screw
personal-care,shikakai
household,smartwatch
fruit-veg,sprouts
health,stevia
chocolates,dark chocolate
stationery,sticker
snacks-biscuits,surja
dairy-bread,taaza
household,table
spices,tamarind
snacks-biscuits,thattai
dairy-bread,toast
noodles-pasta,upma mix
household,vacuum
snacks-biscuits,yellow diamond
dairy-bread,yoghurt
spices,aachi chicken,aachi masala
personal-care,acne
fruit-veg,adrak
personal-care,advansed
cleaning,after
personal-care,almond drops
dairy-bread,amul processed
stationery,bahi
dry-fruit,basil seeds
pooja,betel
household,bin,bracket
snacks-biscuits,brij
dairy-bread,chaas
pooja,chalisa
fruit-veg,chaulai
snacks-biscuits,cheetos
household,chess,chhatri,chimney
dry-fruit,chironji
household,chopper
spices,clove
cleaning,colin
health,combiflam
snacks-biscuits,cornitos crusties
stationery,correction
dairy-bread,cream roll
personal-care,cuticle,dental floss
cleaning,disinfectant
dairy-bread,doi
health,dolo
spices,dried red
cleaning,dustpan
personal-care,ear buds
household,earbuds
chocolates,eclairs
personal-care,everyuth
dry-fruit,walnut
baby,farex
snacks-biscuits,flips
sauces,forest honey
health,free gold
sugar-salt,sugar
oil-ghee,refined
snacks-biscuits,bisk
noodles-pasta,bar muesli
fruit-veg,fresh turmeric
beverages,fruit water
pooja,ghanti
health,giloy
stationery,glitter
fruit-veg,gooseberry
pooja,gulal,havan
household,hose
baby,huggies
frozen,ice candy
chocolates,candy
household,iffco
pooja,jyot
sauces,kachri
fruit-veg,karonda
noodles-pasta,kelloggs special
fruit-veg,kheera
spices,kulambu
fruit-veg,lauki
household,lego
stationery,letter
personal-care,lifebuoy
dairy-bread,long life
snacks-biscuits,masala peanuts
household,matchbox
pooja,mauli
beverages,mineral
personal-care,moisturiser
dry-fruit,munakka
beverages,natural mixed
baby,nestle nestum
noodles-pasta,noodle
spices,onion powder
noodles-pasta,horeca
spices,keya,pepper powder
personal-care,pepsodent
snacks-biscuits,pista roll
beverages,pressery
household,prestige
frozen,prov chicken
spices,pushp
beverages,panna
cleaning,rekha chalk
health,revital
personal-care,rexona
snacks-biscuits,ribbon pakoda
fruit-veg,sahjan
noodles-pasta,salad
sauces,sangri
household,saw
cleaning,scrubber
household,serving
atta-rice-dal,sharmili
pooja,sindoor
beverages,soda water
spices,sonth
atta-rice-dal,soya wadi
household,steamer,strainer
snacks-biscuits,sunfeast farmlite
health,support
fruit-veg,tapioca
beverages,tata copper
cleaning,toilet brush
household,tokri
personal-care,toner
household,tool
fruit-veg,tori
personal-care,trimmer
health,triphala
chocolates,twix
snacks-biscuits,cookie
frozen,vadilal
spices,tikka masala
household,washer
dry-fruit,whole cashew
sauces,wingreens,zandu honey
fruit-veg,aam
household,adapter
snacks-biscuits,aloo lachha
dairy-bread,amul milk
fruit-veg,ananas
atta-rice-dal,aravalli
household,balti
atta-rice-dal,barley
household,bat
spices,bcool
snacks-biscuits,bhakhari
fruit-veg,bhindi
atta-rice-dal,black chana
personal-care,boroline
chocolates,bounty
health,bp
spices,butter masala
pet,canin
spices,catch jeera
fruit-veg,cauliflower
stationery,chalk box
snacks-biscuits,charliee
atta-rice-dal,suji
pooja,akshat
spices,chat masala
dry-fruit,chilgoza
pooja,chunri
personal-care,cinthol,clinic
fruit-veg,cob
personal-care,condom,condoms
tea-coffee,continental
stationery,craft
spices,curry powder
fruit-veg,custard apple
household,cutlery
fruit-veg,daab
spices,dabeli
personal-care,dabur red
fruit-veg,date khajoor
personal-care,dettol
atta-rice-dal,dried peas
dry-fruit,dried
fruit-veg,aloo bukhara,plum,elephant
personal-care,fair
pooja,flowers
frozen,french fries
dairy-bread,fresh paneer
spices,fry masala
sauces,ganesh khichiya
cleaning,genteel
stationery,glue stick
spices,goda
snacks-biscuits,golgappe
atta-rice-dal,granules
household,hacksaw
personal-care,hamam
spices,hamdard khaalis
household,hanging
dairy-bread,harvest gold
household,hathauda
pooja,hawan
stationery,hindi
spices,jaiphal
dairy-bread,jersey
pooja,jhula
snacks-biscuits,laddu,gopal
pooja,karwa
household,pot
fruit-veg,kathal,kele
snacks-biscuits,kellogs
household,kerosene
noodles-pasta,khichdi
pet,kitten
noodles-pasta,knorr
atta-rice-dal,kolam rice
beverages,kombucha
snacks-biscuits,mad
baby,mamypoko
pooja,mangaldeep
chocolates,mapro falero
snacks-biscuits,masala moongfali
spices,masale
health,mass
atta-rice-dal,masuri
household,mattress
spices,methi dana
dairy-bread,milk powder,soya milk
beverages,badam milk
atta-rice-dal,millets
fruit-veg,muskmelon
snacks-biscuits,namak pare
sugar-salt,namak
snacks-biscuits,nankhatai
cleaning,naphthalene
snacks-biscuits,navratan mix
fruit-veg,nenua
sauces,nutella
household,otg
baby,pacifier
household,pankha,paper cup
fruit-veg,parsley
snacks-biscuits,party mix
household,party
fruit-veg,passion
household,plates,plug
cleaning,pocket bathroom
chocolates,polo
sauces,priya papad
atta-rice-dal,puffed
sauces,pure honey
household,raincoat
spices,raita masala
beverages,real activ
personal-care,repair,foot
stationery,reynolds
snacks-biscuits,roasted makhana
household,rolling
atta-rice-dal,rozana
stationery,ruler
spices,sabut,sabzi masala
oil-ghee,saffola oil
snacks-biscuits,sandesh
personal-care,santoor
cleaning,scrub pad
noodles-pasta,sevai
fruit-veg,shakarkandi
snacks-biscuits,shakarpara
personal-care,shaver
household,slicer
beverages,smoothie
fruit-veg,spring onion
household,straw
snacks-biscuits,sunfeast glucose
fruit-veg,suran
sugar-salt,sweetener
household,thaila
sauces,thecha
household,toilet paper
beverages,tonic
personal-care,toothpick,tresemme
health,tulsi drops
spices,vedartha,vegetable masala
dry-fruit,walnuts
sauces,wild honey
cleaning,wiper
fruit-veg,aadu
dairy-bread,amul cream
snacks-biscuits,anmol yummy,appalam pappadam
frozen,arun
chocolates,toffee
dairy-bread,flavoured milk
chocolates,mentos,babol
personal-care,babool
stationery,backpack
spices,badi elaichi
atta-rice-dal,badi
fruit-veg,bael
personal-care,bajaj
snacks-biscuits,bakarwadi
household,baking paper
stationery,paper
spices,jk
tea-coffee,bakri
household,balloon
fruit-veg,banana flower
stationery,bands
personal-care,banian
chocolates,bar one
fruit-veg,basil
dairy-bread,bater
spices,bath masala
fruit-veg,bathua
cleaning,baygon spray
fruit-veg,bel fal
spices,best
beverages,beverage
snacks-biscuits,bhaja,bhujialalji
fruit-veg,bhutta
noodles-pasta,biryani
stationery,blank
frozen,boneless
beverages,bovonto
cleaning,bowled
fruit-veg,brinjal
snacks-biscuits,britannia rusk
fruit-veg,broccoli
atta-rice-dal,brown rice
health,burnol
oil-ghee,butter loose
dairy-bread,butter milk,butter packet
beverages,campa
household,can
spices,carom
pet,cattle
household,ceiling
chocolates,celebrations
health,cetirizine
spices,chakri
snacks-biscuits,chana chur
dairy-bread,cheese slice,cheesecake
spices,chef
fruit-veg,cherry,chestnut
snacks-biscuits,chhedas,chho
atta-rice-dal,chhole packet
fruit-veg,chichinda
frozen,chillz
sauces,chings schezwan
spices,choti elaichi
fruit-veg,hari
household,chuha dawa
tea-coffee,chukku
chocolates,churan goli
health,churan
household,clamp,clothes pegs
health,cofsils
stationery,comic
dairy-bread,condensed
household,coolant
noodles-pasta,cornflakes
dry-fruit,kaju
tea-coffee,cothas
oil-ghee,cottonseed
frozen,curry cut
household,curtain,curtains
pooja,cycle no,cycle royal
fruit-veg,dab
spices,dagad
frozen,dairy choco
spices,dal masala
oil-ghee,dalda
tea-coffee,darjeeling
personal-care,day
stationery,desk,disk
pet,dogs
sauces,dressing
stationery,epoxy putty
personal-care,eyebrow
cleaning,ezee liquid,fast card
dairy-bread,feta
frozen,fillet
stationery,fineliner
spices,fish masala
noodles-pasta,fit flex
snacks-biscuits,fitness
noodles-pasta,cereal
atta-rice-dal,bajra
beverages,fizz
fruit-veg,flat beans
dry-fruit,flavoured cashew
spices,flower kalpasi
oil-ghee,fortune sunlite
dry-fruit,fox
fruit-veg,french beans
atta-rice-dal,french essence
personal-care,eau
fruit-veg,fresh apricot,fresh figs
dairy-bread,fresh malai
snacks-biscuits,freshener mukhwas
chocolates,frubbles
noodles-pasta,fruit cocktail,frutti
household,game
dairy-bread,garlic butter
chocolates,gems
cleaning,ghadi,godrej ezee
personal-care,godrej no
spices,haldi
dairy-bread,gokul milk,gold milk
snacks-biscuits,golgappa
beverages,goli soda
atta-rice-dal,gramiz
cleaning,grass broom
fruit-veg,green garlic
household,grinder
atta-rice-dal,grits
snacks-biscuits,gujiya
household,gun
spices,guntur
sugar-salt,gur ke
frozen,haldirams aloo
snacks-biscuits,haldirams gulab
noodles-pasta,gulab jamun
snacks-biscuits,grb
noodles-pasta,haldirams soya
personal-care,hands
noodles-pasta,handvo
tea-coffee,hasmukhrai
household,headphones
noodles-pasta,hebbars
snacks-biscuits,hello panda
chocolates,hersheys chocolate
sauces,chocolate syrup
beverages,himalayan water
atta-rice-dal,hmt
sauces,honey loose
household,horn
sauces,hummus
frozen,id fresh
spices,imli block
chocolates,imli goli
sauces,imli saunth
health,iodine
snacks-biscuits,ishan
sugar-salt,jaggery packet
beverages,jaljeera packet
atta-rice-dal,jammu,jau
snacks-biscuits,jhal
cleaning,jhanwa
health,jivan
household,junction
spices,ka phool,ka rang
fruit-veg,kadi
tea-coffee,kahwa
fruit-veg,kakdi
personal-care,kanghi
atta-rice-dal,kangni
household,kapde ki
spices,kashmiri chilli
frozen,kebab
household,keel
pet,khal
fruit-veg,khubani fresh
dry-fruit,khubani
dairy-bread,khula
spices,khus khus
atta-rice-dal,dana
household,knight refill
spices,kolhapuri masala
dairy-bread,kool milkshake
snacks-biscuits,krackjack
atta-rice-dal,kulthi
fruit-veg,kundru
snacks-biscuits,laddoo
baby,lal tail
fruit-veg,lemon grass
atta-rice-dal,lentils
pet,litter
spices,long pepper
fruit-veg,lotus stem
household,machhar coil
frozen,machhli
sauces,mapro crush
beverages,crush
household,masher
dairy-bread,mawa packet
personal-care,maybelline
pet,me
atta-rice-dal,meetha soda
spices,methi powder
stationery,microsd
household,microwave
beverages,milkshake mix
snacks-biscuits,mini papad
household,mirror
dry-fruit,mix dry
atta-rice-dal,mogra rice
household,mombatti
dairy-bread,morde
spices,mutton masala
frozen,mutton
atta-rice-dal,nariyal powder
stationery,navneet
personal-care,night
beverages,nimbooz
stationery,notes
noodles-pasta,nut mix
household,out refill
sauces,pachadi
beverages,packaged
noodles-pasta,pakoda
household,pana
noodles-pasta,pancake mix
spices,panch
health,paracetamol
atta-rice-dal,parboiled
fruit-veg,parwal
pet,pashu
health,pattee
snacks-biscuits,peanut packet
fruit-veg,peas fresh
noodles-pasta,penne rigate
snacks-biscuits,peri peri
chocolates,perk
baby,pigeon bottle
health,pill
dry-fruit,pine nuts
spices,pipli
household,plas
dairy-bread,plus milk
cleaning,pochha cloth
frozen,pomfret
noodles-pasta,pongal mix,porridge
beverages,powder packet
spices,jaljeera powder
pooja,prayer
cleaning,presto garbage
household,garbage
pooja,pujan
spices,puliogare,puliyogare powder
household,purifier,rain
atta-rice-dal,rajdhani rajma,rajma packet
noodles-pasta,ramji
baby,rash
fruit-veg,raw banana,raw turmeric
health,relispray
snacks-biscuits,rewari
pooja,round cotton
personal-care,rui,rumal
atta-rice-dal,sabudana packet
oil-ghee,safed makhan
sauces,saffola honey
spices,saffron
atta-rice-dal,samak,sampann dal
spices,sampann spices
household,sandals
spices,sandwich masala
personal-care,sanitary
health,saridon
personal-care,savlon hand
household,screen
cleaning,scrub brush
spices,seeds white
snacks-biscuits,shadani
chocolates,mango bite
household,shade
personal-care,shadow
health,shatavari
household,signoraware,silai
cleaning,silver polish
dry-fruit,simply better
fruit-veg,singhara
household,slides
beverages,smoothies
health,soframycin
personal-care,solution
household,spatula,speaker
stationery,square
frozen,steak
stationery,stencil
household,stool
oil-ghee,sundrop oil
household,super glue
fruit-veg,suva,sweet potato
household,taala
sauces,tabasco
stationery,tape dispenser
dairy-bread,tart
beverages,tata water
spices,tej
household,terminal
cleaning,tezaab
snacks-biscuits,thenkuzhal,tiger krunch
fruit-veg,tinda
cleaning,toilet acid
personal-care,tooth,toothpicks
household,tray,tubelight
spices,undhiyu
personal-care,vajradanti,vatika,veet
household,velcro
dry-fruit,watermelon seeds
health,weighing scale
household,digital
stationery,scale
atta-rice-dal,wheat grain
spices,white pepper
fruit-veg,zucchini
spices,aachi bajji
health,aid
personal-care,ajmal
beverages,alkaline
chocolates,almond chocolate
sauces,aloo fryums
stationery,spiral
frozen,amul epic
dairy-bread,amulya dairy
snacks-biscuits,anarsa
fruit-veg,ankurit
cleaning,ant
baby,aptamil
atta-rice-dal,arrowroot powder
pooja,artificial
frozen,asal
stationery,atlas
household,audio
oil-ghee,avocado oil
fruit-veg,avocado
health,ayurvedic cream
stationery,ballpoint
pooja,banana leaf
household,band
atta-rice-dal,bansi
dairy-bread,basundi
spices,bath powder
personal-care,bathing
cleaning,beco
sauces,bee,beurre
snacks-biscuits,bhadang
atta-rice-dal,bhog rice
pet,bhusa
household,bicycle
snacks-biscuits,biji
spices,black mustard
cleaning,bleach
spices,turmeric
oil-ghee,emami healthy
personal-care,medimix
oil-ghee,blended
tea-coffee,blue tokai
pet,breed
tea-coffee,brew
dairy-bread,britannia butter
snacks-biscuits,britannia potazos
chocolates,bueno
dairy-bread,buns
snacks-biscuits,burfi
personal-care,care odonil
household,case
dry-fruit,cashew nuts
beverages,catch clear,catch spring
spices,chaap masala
personal-care,chaddi
fruit-veg,chakka
household,chammach
atta-rice-dal,chana kala
snacks-biscuits,chekkalu
spices,chettinad masala
snacks-biscuits,chhena gaja,chhena poda
dairy-bread,chhena
frozen,chicken wings
noodles-pasta,choley
household,chopping
noodles-pasta,classic masala
atta-rice-dal,masala oats
snacks-biscuits,classic salted
personal-care,cold cream
chocolates,compound chocolate
household,confetti,cookware
spices,cool prickly
personal-care,dermi
dairy-bread,cottage,cream cheese,creambell
beverages,crown
noodles-pasta,crunchy muesli
fruit-veg,cucumber
spices,curry leaf
pooja,cycle haripriya,cycle speciality
atta-rice-dal,dal loose,dal mix
noodles-pasta,dal palak
personal-care,dant
household,dashboard
tea-coffee,davidoff
personal-care,detan
household,dhakkan
noodles-pasta,dilli
pooja,divine mist
household,doormat,dr fixit
personal-care,dr reddys
spices,dry mango
household,drying
snacks-biscuits,dukes nibbles
spices,dum masala,elaichi powder
health,electral powder
dairy-bread,evaporated
health,eye drops
personal-care,eye mask,eyelash
household,faucet
cleaning,fena
pet,filter
cleaning,sponge
health,fish oil
stationery,flair
household,flask
cleaning,flying insect
health,forte
snacks-biscuits,fruit bar
household,funskool
noodles-pasta,fusilli
household,gadda,gamla
noodles-pasta,geki
snacks-biscuits,ghevar
pooja,gomti
household,disc
pooja,good luck
fruit-veg,grapefruit
household,grater
sauces,gulkand
snacks-biscuits,haldirams takatak
health,hamdard
snacks-biscuits,harish
personal-care,herbal
beverages,hersheys milkshake
chocolates,chocolate flavour
personal-care,himalaya purifying
household,hit spray,homelite
sauces,honey pure,honey twigs
beverages,horlicks vanilla
stationery,index
health,india moringa,india revitalise,inhaler
cleaning,jaali
sauces,jeera papad
spices,jeera whole
household,juicer
fruit-veg,kagzi
household,kainchi
spices,kala masala
snacks-biscuits,kalakand
spices,kanda
pooja,kapur
snacks-biscuits,karanji
sugar-salt,karupatti
spices,kasoori
atta-rice-dal,kavuni
household,khad
atta-rice-dal,kisaansay
cleaning,kiwi shoe
household,shoe polish
noodles-pasta,kofta
sugar-salt,kolhapuri jaggery
beverages,koolerz
dairy-bread,kulcha
spices,laal
household,lace
personal-care,lakme
pooja,lakshmi
household,lantern
tea-coffee,lavazza
pooja,laxmi
cleaning,liquid vaporiser
personal-care,listerine
snacks-biscuits,maniarrs
spices,marathi
sauces,marmalade
snacks-biscuits,maska
personal-care,massage oil
sauces,masterchow
atta-rice-dal,masur
personal-care,mehendi
household,microfibre
fruit-veg,microgreens
spices,milagai
snacks-biscuits,mirchi bada
personal-care,moisture
noodles-pasta,monte whole
dry-fruit,moongfali
cleaning,mortein naturgard
sauces,multifloral
health,zandu
dairy-bread,akshayakalpa
fruit-veg,mushroom
household,button
spices,mustard powder
health,nasal
frozen,nic
atta-rice-dal,nirapara
noodles-pasta,nongshim
chocolates,nut chocolate
cleaning,odonil zipper
snacks-biscuits,oreo
household,origami
health,pachak
dry-fruit,chhuhara
noodles-pasta,paneer mix
household,panel
stationery,pins
snacks-biscuits,papadums
dairy-bread,parmesan
pet,parrot
household,toy,patang,paydan
stationery,pencils
sauces,pesto
fruit-veg,phal
household,pillow
sauces,pizza topping
snacks-biscuits,plain papad
health,plaster
snacks-biscuits,poli
household,pop
dry-fruit,popular cashew
pooja,prasad
household,printed
atta-rice-dal,pro nature
beverages,prohance
household,pu
stationery,foam
fruit-veg,pumpkin
pet,purepet
household,putty
beverages,raskik
atta-rice-dal,raw peanut,raw rice
sauces,recipe fryums
noodles-pasta,recipe goan
sauces,recipe madras
atta-rice-dal,red rajma
sauces,rice papad
spices,ajwain
dairy-bread,ricotta
atta-rice-dal,roasted rava
sauces,rose syrup
cleaning,rust remover
sauces,salsa
pooja,sangrah
snacks-biscuits,sarkara,seedai
fruit-veg,shalgam
pooja,shivling
spices,shorshe
beverages,slice,sofit
dairy-bread,standardised
household,storage box
spices,story
fruit-veg,sugarcane
household,sui
noodles-pasta,superfood
chocolates,tac
sauces,tahini
pet,taiyo
spices,tandoori masala
household,tank
snacks-biscuits,tata soulfull
fruit-veg,taza
dry-fruit,khajoor
baby,teether
household,teflon
sugar-salt,tirupati jaggery
household,tong
snacks-biscuits,coated
spices,magic masala
snacks-biscuits,try,roasted chana
dairy-bread,modern
dry-fruit,trail
spices,turmerichaldi
personal-care,underarm
stationery,uni
household,volleyball
dairy-bread,weikfield custard
health,wellness
beverages,glucon
health,glucose powder
fruit-veg,karela
household,window,wonderchef
personal-care,yardley
dairy-bread,yuthika
household,zipper
spices,aachi gobi
noodles-pasta,aachi instant,aachi rava
pooja,aachman
household,spoon
pooja,aak,abir
cleaning,activ plus
oil-ghee,active oil
health,active
snacks-biscuits,aditi
household,airpods
atta-rice-dal,aisle instant
beverages,the aisle
spices,aisle
noodles-pasta,vanilla essence
spices,ajwa
household,akash
dry-fruit,akbari
tea-coffee,al fina
health,alcohol
snacks-biscuits,all rounder
health,herb
atta-rice-dal,almond essence
fruit-veg,ambadi
noodles-pasta,ambika appalam
cleaning,ammonia
fruit-veg,amrud
sauces,amsul
chocolates,amul bindaaz
dairy-bread,amul cheddar
frozen,amul choco,amul creme
dairy-bread,amul lightly,amul pure,amul rasmalai,and polson
atta-rice-dal,cornflour
snacks-biscuits,cremica
pooja,stop
household,and staple
snacks-biscuits,anil happala
stationery,animals
household,ankle
atta-rice-dal,annam
stationery,anniversary,answer
pet,anti bark
household,anti fog,anti rust
personal-care,anti wrinkle
noodles-pasta,appam mix
dry-fruit,apricot
household,apron,araldite rapid,archies
personal-care,argan
health,arm sling
dairy-bread,arokya
household,aroma diffuser
cleaning,aroma
snacks-biscuits,arrowroot
stationery,art board
health,arthrella
frozen,ashoka mini
noodles-pasta,ashoka shahi
health,ashokarishta
fruit-veg,asparagus
sauces,avakaya
atta-rice-dal,avalakki
personal-care,avenue
dairy-bread,ayur
dry-fruit,badam mamra
snacks-biscuits,mamra
spices,priya
fruit-veg,badami
stationery,badge
dairy-bread,baguette
fruit-veg,bahadoli
noodles-pasta,baked beans
snacks-biscuits,bal mithai
household,balance
snacks-biscuits,balushahi
fruit-veg,bamboo shoots,banana pepper,banarasi amla
dairy-bread,banas
stationery,bank
household,banner
stationery,birthday
snacks-biscuits,bar variety
household,barbie
atta-rice-dal,barilla lasagne
cleaning,bathroom brush
household,bathroom,batta
snacks-biscuits,bauli,bean papadum
household,beater
fruit-veg,beetroot
sauces,beeveda
pooja,bel
fruit-veg,bell pepper
household,bench
spices,benzoate
noodles-pasta,berry crunch
pooja,bhagwat,bhai
atta-rice-dal,bhajani
pooja,bhasma
atta-rice-dal,bhatt
snacks-biscuits,bhelpuri
chocolates,better
frozen,bhetki
snacks-biscuits,bhujiya,bhuna chana
spices,bhurji
household,bib cock
snacks-biscuits,bihari,bikaneri
cleaning,bike wash
household,bike
fruit-veg,bilimbi
personal-care,binaca
stationery,binder,binding
personal-care,bis
noodles-pasta,bites choco
atta-rice-dal,black eyed
frozen,black grape
spices,black sesame
household,blaster
cleaning,bleaching
household,blocks
fruit-veg,blood
personal-care,bobby,bodywash
household,boiler
dairy-bread,anda
snacks-biscuits,bombay puri
household,garden
sauces,pickled
health,bonnisan
cleaning,borax,boric,bottle brush
household,bottle
cleaning,trap
pooja,copper
household,rat
baby,sipper
beverages,and up
household,bow
stationery,box set
personal-care,boxer
health,brace
household,brass nipple
cleaning,brasso
household,breaker
baby,breast milk
household,bags
frozen,breast
pet,breeding
dairy-bread,brie
personal-care,brightening
snacks-biscuits,britannia golmaal,britannia jeera,britannia timepass
fruit-veg,broad
atta-rice-dal,broken rice,brown chickpea
frozen,browns
personal-care,brylcreem,bubble bath
household,bubble
dairy-bread,wrap
pet,budgie
household,buds
chocolates,galaxy
stationery,bulldog
baby,bumper
frozen,burger patty,butterscotch bliss
noodles-pasta,butterscotch custard
household,butyl,cabinet
spices,cajun
pooja,cakes
household,calling
health,calpol
dairy-bread,camembert
household,camera
beverages,canada
snacks-biscuits,candies
stationery,canvas
household,capacitor,car polish
cleaning,car wash
household,car wax
stationery,card reader
personal-care,carefree
household,carrier,carton box
snacks-biscuits,cassava
spices,catch jaljeera
beverages,jaljeera
spices,catch podi
cleaning,caustic
dairy-bread,cavins vanilla
chocolates,center shock
fruit-veg,chaina,chakaiya
household,chakki,chakla
pooja,chameli,champa
cleaning,chandi polish
snacks-biscuits,chandrakala
household,channel,charging
fruit-veg,charlie
atta-rice-dal,charminar
fruit-veg,cheera
atta-rice-dal,chena
fruit-veg,cherries
sauces,chhagan
dry-fruit,chia seed
pet,chicken chunks
frozen,chicken gizzard,chicken ham,chicken keema,chicken meatballs
dairy-bread,chicken patty,chicken puff,chicken roll
frozen,chicken samosa,chicken sausage
tea-coffee,chicory
sauces,chili papad
snacks-biscuits,lijjat
household,chilli seeds
cleaning,chinti
fruit-veg,chipsona
snacks-biscuits,chirote
household,chisel
noodles-pasta,chitranna
snacks-biscuits,choco sticks
chocolates,candyman
pet,chokar
spices,chokha
pooja,chola
noodles-pasta,chole
snacks-biscuits,chop
pooja,chowki
noodles-pasta,chowmein
household,christmas,chulha,chuna
spices,citric
personal-care,claw clip
household,clay modelling
personal-care,cleansing
household,clogs
beverages,club soda
fruit-veg,cluster beans
household,coaster,coat
cleaning,cockroaches
chocolates,cocon
cleaning,coconut broom
pooja,coconut copra
dry-fruit,dry coconut
sugar-salt,coconut jaggery
dairy-bread,coconut macaroon,coconut patties
household,cocopeat
health,cold pack
baby,colicaid
personal-care,collagen
stationery,coloured
household,commode
stationery,compass
personal-care,complete care
household,compression
pooja,conch
household,connector,cork ball
stationery,cork
household,cotton manjha
health,cotton roll
household,cotton takiya,cotton waste
dairy-bread,cow fresh
frozen,crab,crafted
household,crawling insect
stationery,crayola,crayon
frozen,cream bell,creamy crunchy
household,crockery,cruet
beverages,cubes packet
household,cupcake liner
stationery,curler
household,curling
personal-care,cussons
household,cycle bell,cycle freewheel
pooja,cycle lia
cleaning,room freshener
household,cycle mudguard,cycle pedal,cycle reflector,cycle seat,cycle sprocket,cycle stand,cycle tube
pooja,cycle
oil-ghee,til oil
snacks-biscuits,all in
personal-care,dabur anmol
snacks-biscuits,anmol
beverages,dabur gulab
personal-care,gulab jal
health,dabur hepano,dabur imudab,dabur laxirid
dairy-bread,dairy chocolate
frozen,dairy dietz
dairy-bread,dairy milkshake
frozen,dairy sundae
spices,dal dhokli
snacks-biscuits,dalmoth
noodles-pasta,dalwada
household,dart
cleaning,dash
household,deep fryer
fruit-veg,delicious apple
snacks-biscuits,delicrunch premium
atta-rice-dal,desiccated
pooja,dhaga gola
atta-rice-dal,dhal
health,diabecon
stationery,dictionary
cleaning,diffuser
spices,dijon
dairy-bread,dinner
snacks-biscuits,dipped
cleaning,dish
household,distilled
beverages,divya jal
health,divya
dry-fruit,dmart swaad
stationery,document
dairy-bread,donut
snacks-biscuits,doublemint
beverages,drinking
pet,drontal
fruit-veg,drumstick
atta-rice-dal,dry loose
sauces,ds syrup
health,liv
household,duct
noodles-pasta,dum
beverages,duper
pooja,durva
pet,ear mite
personal-care,ear
household,earpods
stationery,easel
dairy-bread,egg puff
spices,elaichi black
household,electric
dry-fruit,elements flax
health,elements rolled
snacks-biscuits,elite premium
spices,ellu podi
personal-care,emami,enchanteur
beverages,enerzal orange,english lime
personal-care,epilator
household,epoxy
personal-care,eucalyptus
health,evion
stationery,exam
health,eye pad,eye wash
household,cup
stationery,eyes,fabric glue,fabric scissors
dry-fruit,farmley panchmeva
household,feather
pet,feeder,feeding
personal-care,feminine
household,fertiliser
dry-fruit,figs
health,finger splint
frozen,fingers
dairy-bread,firm
pet,fish medicine,fish net
stationery,flash cards
household,flash machine,float
sauces,floral honey
baby,florite
personal-care,floss
household,flower vase,flux,fm
noodles-pasta,food earth
household,food processor
atta-rice-dal,fortune rajma
frozen,french vanilla
spices,freshly
cleaning,fridge
pet,frontline
household,frother
spices,fryrums
snacks-biscuits,fun
household,fuse
atta-rice-dal,gahat
pooja,gamosa
snacks-biscuits,ganesh jeera
spices,jeera
snacks-biscuits,ganesh papad
sauces,ganesh plain
fruit-veg,ganna
spices,garlic magic
dry-fruit,gatta
pooja,kamal
health,gauze
household,gear
health,gel ice
personal-care,gel pod
noodles-pasta,gelatin
stationery,get
household,gift tag
atta-rice-dal,gingelly
pooja,gladiolus
stationery,globe
household,glue sticks
snacks-biscuits,sticks
atta-rice-dal,gobindobhog
spices,bengali
health,gokhru
atta-rice-dal,golden sella
chocolates,goli loose
fruit-veg,gongura
household,goodknight
cleaning,fabric
personal-care,mens
household,gota patti
dairy-bread,gouda,govind
stationery,grammar
cleaning,grease
beverages,green apple
tea-coffee,green ritual
pooja,griha
household,grout
dairy-bread,gruhini
atta-rice-dal,guar
health,guard cream,guggul
pet,guinea
atta-rice-dal,gur patti
household,gym
snacks-biscuits,haldirams khatta
noodles-pasta,haldirams multigrain
snacks-biscuits,haldirams orange
frozen,haldirams tandoori
dairy-bread,tandoori naan,garlic naan
chocolates,halls mint
household,hamper
health,hand massager
household,hand planer
snacks-biscuits,hariom
household,hath
dairy-bread,hatsun
household,heat shrink
atta-rice-dal,hello tempayy
chocolates,hersheys choco,hersheys syrup,flavor
household,hex
personal-care,himalaya hiora
sauces,himalaya honey
health,himalaya quista,himalaya rumalaya,himalaya septilin,himalaya tulasi
personal-care,himalaya under
beverages,hindustan
cleaning,hit
stationery,hole
sauces,honey jamun,honey patanjali
fruit-veg,honeydew
household,hoop,hot box,hot wheels
stationery,hub
personal-care,hydro
beverages,boost
health,hydrogen
household,ice pack,idli mould
snacks-biscuits,imarti
health,india amla
tea-coffee,india simply
spices,india tata
snacks-biscuits,indian madras
sauces,indian original
personal-care,inner
cleaning,insta kill
household,mortein insta
cleaning,coil
atta-rice-dal,instant idiyappam
household,ironing
health,isolate
chocolates,itc
sugar-salt,jaggery pieces
snacks-biscuits,rasmalai,jalebi
fruit-veg,jambiri
health,jatamansi
atta-rice-dal,jaya
pet,jerky
spices,jhalmuri
household,jhara,jigsaw
personal-care,jockey
health,johnsons cotton
personal-care,cotton wool
household,joint
personal-care,jojoba oil
stationery,jotter
dry-fruit,jumbo cashew
atta-rice-dal,juwar
cleaning,ka brush
beverages,ka jar
household,jar
spices,kabab
pet,kadbi
spices,kadhai masala
snacks-biscuits,kairi
spices,kala
pooja,kalava
household,kalchi
fruit-veg,kali tulsi
health,kalmegh
personal-care,kangi
pooja,kani
snacks-biscuits,karasev,karnataka
personal-care,karpin
chocolates,kat
cleaning,kathor
spices,katori masala
pooja,kaudi
noodles-pasta,kelloggs fruit
frozen,kerala parotta
sauces,kesaria syrup
noodles-pasta,kewra essence
stationery,keyboard
snacks-biscuits,khichiya,khichu
fruit-veg,khirni,khol
snacks-biscuits,khopra
personal-care,khus attar
pooja,attar
cleaning,ki jhadu
household,lakdi
beverages,kingfisher
fruit-veg,kinnow
household,kitchen timer
health,kn
household,knee guard
beverages,kokum syrup,kool cafe,kool mango
spices,kootu
noodles-pasta,korean instant
snacks-biscuits,kothimbir
dairy-bread,krishna
household,kulhad
stationery,clay,doh
personal-care,gatsby
household,kundi,kursi
pooja,kusha
atta-rice-dal,kwality fruit
beverages,lahori
pooja,lal dhaga
fruit-veg,lal palak
household,lalten
stationery,laminating
sugar-salt,lap
stationery,laptop
household,stand,brass,lattu
dairy-bread,laughing
household,laundry brush
cleaning,laundry
personal-care,lavender oil
snacks-biscuits,lazzat
health,leaf
stationery,legal
snacks-biscuits,lehsun papad
fruit-veg,lehsun
beverages,lemoneez
household,level,li,liberty
dry-fruit,life cashew
atta-rice-dal,life sesame
cleaning,limescale,lint
fruit-veg,long beans
snacks-biscuits,lotus makhana
stationery,luggage
chocolates,luvit
stationery,luxor
atta-rice-dal,maavu
dry-fruit,macadamia
cleaning,machhar
household,machhardani,machine oil
frozen,madagascar
household,magic slate
stationery,slate
spices,mahaleb
snacks-biscuits,makhana masala
atta-rice-dal,makka
noodles-pasta,makki
dairy-bread,malai fresh
household,mallet
snacks-biscuits,malpua
fruit-veg,malta
beverages,malty
spices,malvani
noodles-pasta,manchurian balls
fruit-veg,mandarin
frozen,mango bar
dairy-bread,mother dairy
chocolates,dairy milk
spices,mango powder
personal-care,manicure
pooja,manjira
household,manure
sauces,maple
chocolates,mapro chocolate
beverages,mapro falooda
sauces,mapro strawberry
chocolates,march
frozen,marinated
dairy-bread,mario butter
snacks-biscuits,mario
spices,masala waala
household,matches
stationery,maths
atta-rice-dal,matki
fruit-veg,mauritius
household,maxo,mcb
health,medical
spices,meen
personal-care,mehandi
frozen,cone
snacks-biscuits,methi gota
stationery,micro
cleaning,microfiber
dairy-bread,milk milma,milma pride,milma prime
personal-care,minimalist
snacks-biscuits,mirchi papad
sauces,chilli papad
fruit-veg,green chilli
sauces,dnv
snacks-biscuits,mirchi vada
noodles-pasta,vada
atta-rice-dal,sabudana
spices,mirchi
fruit-veg,mitha nimbu
pooja,mithai box
household,mitre
spices,mix for
noodles-pasta,pav bhaji
dairy-bread,pav
atta-rice-dal,mixed dal
dry-fruit,mixed nuts
fruit-veg,mochai
pooja,modak
personal-care,monkey
health,moov
atta-rice-dal,muesli crunchy
chocolates,mulberry chocolate
fruit-veg,mulberry
dairy-bread,chocolate eclair
frozen,murgi
beverages,mushrooms
health,musli
snacks-biscuits,muthia
fruit-veg,muzaffarpur
personal-care,mysore sandal
noodles-pasta,naan mix
atta-rice-dal,namdharis
spices,nandan
beverages,natural apple,natural litchi
fruit-veg,litchi
beverages,natural mango,natural water
health,nebulizer,neck
personal-care,massager
health,neem powder
beverages,neera
household,neon
health,neosporin powder
tea-coffee,nespresso
dairy-bread,nestle everyday
stationery,whitener
snacks-biscuits,nestle koko
dairy-bread,nestle milk
household,new year
health,news
beverages,nimbu soda
spices,ninja
stationery,notice
chocolates,nova nova
snacks-biscuits,choco pockets
fruit-veg,nungu
noodles-pasta,nut muesli
dry-fruit,nut urge
sauces,nutralite
atta-rice-dal,nutrela
cleaning,nylon brush,odonil lavender
sauces,oelek
stationery,ohp
household,oil dispenser,okra seeds
fruit-veg,okra
personal-care,olay
oil-ghee,olive pomace
sauces,olives sliced
stationery,omr
tea-coffee,omt
fruit-veg,lemongrass
noodles-pasta,only
beverages,orange rush
health,fast
atta-rice-dal,organic idly
noodles-pasta,orika red
spices,chilli flakes
snacks-biscuits,orion
chocolates,choco pie
household,oven glove
chocolates,paan mouth
personal-care,mouth spray
household,packet,packing
fruit-veg,pahari
stationery,painting
household,pair
cleaning,shoe
household,palang
oil-ghee,palm oil,palmolein
sauces,ruchi
dry-fruit,flax seed
spices,karam
dairy-bread,heritage
noodles-pasta,idli
atta-rice-dal,rava
personal-care,pampers
pooja,panchang
atta-rice-dal,panchmel
noodles-pasta,panchmeva mix,paneer paratha
dairy-bread,paneer puff
noodles-pasta,paneer roll
spices,panipuri masala
noodles-pasta,paniyaram
snacks-biscuits,panjiri
household,paseo
snacks-biscuits,pass
health,patanjali badam
atta-rice-dal,patanjali oats,patanjali rajma
snacks-biscuits,pazham
fruit-veg,peach
snacks-biscuits,peanut ball
spices,peanut podi
dry-fruit,pecan nuts
personal-care,pedicure
pooja,peela
personal-care,peppermint
dry-fruit,peri
stationery,permanent
fruit-veg,persian
snacks-biscuits,phirni
household,phuljhadi
frozen,phulka
baby,pigeon nipple
personal-care,pimple
stationery,pin remover
fruit-veg,pindkhajur
cleaning,pine
dry-fruit,pista khara
cleaning,pitambari shining
spices,pithla
dairy-bread,pizza cheese
frozen,pizza
noodles-pasta,plain oats
household,playing
cleaning,pledge,plunger
household,pochha
noodles-pasta,polson custard
dairy-bread,brown polson
atta-rice-dal,corn starch
stationery,pom
atta-rice-dal,poongar
pet,pooper
snacks-biscuits,potato lite
noodles-pasta,potato mix
sauces,potato papad
pooja,pothi
household,potting
beverages,powerade
snacks-biscuits,prabhuji
frozen,prasuma,prawn
personal-care,pregnancy test
dry-fruit,premium cashew
personal-care,protection
cleaning,savlon
personal-care,antiseptic
health,protinex mama
dry-fruit,prov,prunes
snacks-biscuits,nutty
health,pudina goli
snacks-biscuits,puff bites
spices,pulao masala
noodles-pasta,pulao
atta-rice-dal,haryana
pooja,mogra
spices,puliyogare
household,pulley
atta-rice-dal,pulses
personal-care,pumice
snacks-biscuits,punjabi tadka
noodles-pasta,puramate vanilla
household,push
pooja,quran
pet,rabbit
personal-care,radiance
spices,ragda
atta-rice-dal,ragi
cleaning,raid
household,killer spray
cleaning,insect killer
atta-rice-dal,rajdhani chana
beverages,rajhans aqua
atta-rice-dal,rajma
pooja,ramayan
fruit-veg,rambutan
snacks-biscuits,ramdev
health,rantac
spices,rassa masala
fruit-veg,rasthali
household,razai
beverages,real masala
dairy-bread,real thai
beverages,real wellnezz
fruit-veg,jamun
noodles-pasta,recipe aloo,recipe kerala
sauces,recipe udad
fruit-veg,red onion
chocolates,dark
cleaning,compound
household,reflective,rekha insect
cleaning,laxman,insect
stationery,report
snacks-biscuits,revdi
stationery,ribbon
dairy-bread,richs
household,ro
noodles-pasta,roasted seviyan
dairy-bread,rohini
pooja,rose garland
personal-care,rosemary oil
beverages,rosemary water
personal-care,bella
atta-rice-dal,black rice
spices,organic tattva
atta-rice-dal,rosy
dairy-bread,roti pack
household,roti warmer,rubber ball
health,sabja seeds
dry-fruit,sabja
snacks-biscuits,sabzi
cleaning,safai
pooja,sahib
dry-fruit,salted roasted
snacks-biscuits,salty
beverages,sarbath,schweppes ginger
cleaning,scouring
stationery,seal
household,sealant,selfie
atta-rice-dal,sewai
snacks-biscuits,fine
fruit-veg,shahtoot
snacks-biscuits,shakkar para
pooja,shaligram
household,shatranj
personal-care,shawl
pet,sheba
frozen,salmon
household,shin
pooja,shiv
household,shower arm
personal-care,shower
pet,shrimp
atta-rice-dal,sihori
snacks-biscuits,sikkim
household,silicone brush
baby,silicone nipple
household,silicone spray
dairy-bread,silken
cleaning,silverfish
atta-rice-dal,simply
snacks-biscuits,singori,sitabhog
fruit-veg,sitaphal
stationery,sketch
sauces,sliced jalapeno
pet,slicker
chocolates,smarties
frozen,smoked chicken
dairy-bread,smoked paneer
snacks-biscuits,snappers
fruit-veg,snow
household,socket
beverages,sol
noodles-pasta,kadhi
oil-ghee,soybean oil
noodles-pasta,spaghetti
household,spike
fruit-veg,spinach
sauces,spreads
beverages,spring alive
household,sprinkler,squeezer,stabilizer
stationery,staedtler,standard,staple
cleaning,starch spray
snacks-biscuits,stars
stationery,stickers
atta-rice-dal,sticky
household,stove
dairy-bread,strawberry jelly
noodles-pasta,crystals
beverages,strawberry milkshake
household,strip tape
personal-care,strips
pooja,sukha nariyal
personal-care,sunblock
snacks-biscuits,sunfeast wow
cleaning,sunlight
pooja,supari
beverages,sure water
frozen,surmai
dairy-bread,surti ghari
dry-fruit,sweet makhana
snacks-biscuits,sweet thai
spices,tadka masala
noodles-pasta,tarka
spices,tartaric
household,tata tiscon,teddy
baby,teething
household,tennis
beverages,thandai masala
household,thank
spices,thepla masala
stationery,thermocol
atta-rice-dal,thooyamalli
pet,tick
frozen,tiger
noodles-pasta,tikka mix
frozen,tikka
dairy-bread,paneer
household,kadhai
snacks-biscuits,til patti
frozen,tilapia
household,tile adhesive
cleaning,tile
snacks-biscuits,tilkut
household,tin box,tomato seeds
sauces,topping
fruit-veg,totapuri
stationery,transparent
household,trowel
frozen,tub
health,tulsi arka
fruit-veg,arka
pooja,tulsi vivah
atta-rice-dal,tur
personal-care,ubtan
chocolates,unsweetened cocoa
beverages,up lemon
cleaning,urinal
household,valentine
dry-fruit,vedaka raw
dairy-bread,veg patty,veg puff
health,vidarikand
stationery,visiting
personal-care,vitamin
chocolates,waffles
cleaning,wax
household,wd,weeder
snacks-biscuits,wheat rusk
stationery,whiteboard
dry-fruit,whole cranberry
dairy-bread,winkies
baby,wipes dispenser
beverages,women
fruit-veg,wood apple
cleaning,wood
atta-rice-dal,yellow peas
household,yoga block
noodles-pasta,yogabar muesli`
