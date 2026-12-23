// Items with a real pack photo, one line per file in public/packs: the file, then the items it shows (same brand, flavour and pack type, checked by eye).
// "u:" alone = the Universe item with the file's own name. An item covers all its sizes; "!size" after it = a size with another flavour, which keeps its drawing.
const LIST = `
aachi-bajji-bonda-powder u:
aachi-biryani-masala u:
aachi-chaat-masala u:
aachi-cut-mango-pickle u:
aachi-dhaniya-powder u:
aachi-fish-fry-masala u:
aachi-garam-masala u:
aachi-garlic-pickle u:
aachi-haldi-powder u:
aachi-hing-powder u:
aachi-hotel-sambar-powder u:
aachi-kashmiri-chilli-powder u:
aachi-kasuri-methi u:
aachi-kulambu-chilli-masala u: u:aachi-kulambu-chilli-powder
aachi-lemon-rice-powder u:
aachi-madras-sambar-powder u:
aachi-meat-masala u:
aachi-mirchi-powder u:
aachi-mixed-fruit-jam u:
aachi-mutton-masala u:
aachi-pani-puri-masala u:
agarbatti-patanjali u:
almonds-california-nutraj u: u:nutraj-premium-almonds
amul-buttermilk-off u:amul-masti:spiced-buttermilk-200ml u:amul-masti-buttermilk-spice:200ml amul-chaach-200ml
amul-masti-dahi-off u:amul-masti-dahi-cup:200g u:amul-masti-dahi-cup:400g amul-masti-dahi-400g
amul-mishti-doi-off u:amul-mishti-doi
baby-powder-himalaya u:
badshah-compounded-hing u:
badshah-dhania-jeera-powder u:
badshah-kesari-milk-masala u:
badshah-sabut-jeera u:
badshah-safed-mirch-powder u:
badshah-shaan-e-zaika-achar-gosht u:
badshah-shaan-e-zaika-korma-masala u:
badshah-super-hing u:
baidyanath-abhayarishta u:
baidyanath-amla-juice u:
baidyanath-arjunarishta u:
baidyanath-ashokarishta u:
baidyanath-ashwagandharishta u:
baidyanath-chyawanprash u: u:baidyanath-chyawanprash-special u:chyawanprash-baidyanath
baidyanath-dashmularishta u:
baidyanath-giloy-juice u:
baidyanath-gulkand u:
baidyanath-honey u: u:baidyanath-honey-pure-honey
baidyanath-isabgol u:
baidyanath-karela-jamun-juice u:
baidyanath-khadirarishta u:
baking-powder u:weikfield-baking-powder
balaji-aloo-sev u:
balaji-chaat-chaska-off u:balaji-wafers:chaat-chaska-rs-10 balaji-chaat-chaska-10 balaji-chaat-chaska-5
balaji-chana-dal u:
balaji-chana-jor-garam u:
balaji-chataka-tomato-off u:balaji-chataka-pataka:135g
balaji-classic-sev u:
balaji-crunchem-masala-masti u: u:balaji-masala-masti balaji-masala-masti-10 balaji-masala-masti-5
balaji-crunchem-peri-peri u: u:balaji-crunchem
balaji-crunchem-pizzy-masala u:
balaji-farali-chevdo u:
balaji-farali-chivda u:
balaji-gathiya u:
balaji-gippi-masala-noodles u:
balaji-katak-batak-chilli-lemon u:
balaji-masala-sev-murmura u:
balaji-masala-shing u:
balaji-mung-dal u:
balaji-poprings-masala u:
balaji-ratlami-sev u:
balaji-salted-peanuts u:
balaji-sev-murmura u:
balaji-tikha-mitha-mix u:
balaji-wafers-tomato-twist u: balaji-tomato-10 balaji-tomato-5
balaji-wheelos-masala u:
balaji-yumstix u:
basundi-mix-gits u:
besan-fortune u:
besan-tata-sampann u: tata-sampann-besan-1kg tata-sampann-besan-500g
bikaji-aas-paas-papad u:
bikaji-achari-mathri u:
bikaji-baat-cheet-papad u:
bikaji-badam-halwa u:
bikaji-badam-laccha-panchratna u:
bikaji-bhakarwadi u: u:bikaji-mini-bhakarwadi
bikaji-bhavnagri-gathiya u:
bikaji-bhujia u: !bikaneri-bhujia-200g !bikaneri-bhujia-400g !aloo-bhujia-200g !moong-dal-200g !khatta-meetha-200g !mixture-200g !papad !chana-dal
bikaji-bikaneri-bhujia u: bikaji-bhujia-200g
bikaji-bikaneri-bhujia-no-3 u:
bikaji-bikaneri-papad u:
bikaji-bombay-mix u:
bikaji-boondi-bhujia u:
bikaji-chai-puri u:
bikaji-chakoli u:
bikaji-chana-cracker u:
bikaji-chana-jor-garam u:
bikaji-chana-papad u:
bikaji-chaska-maska u:
bikaji-chips-mast-masala u:
bikaji-chowpati-bhelpuri u:
bikaji-classic-mathri u:
bikaji-cocktail-nut-mix u:
bikaji-corn-chips u:
bikaji-cornflakes-mixture u:
bikaji-cream-and-onion-chips u:
bikaji-crushed-moongfali u:
bikaji-crusty-nuts u:
bikaji-dal-biji u:
bikaji-dankoli u:
bikaji-dil-khush-papad u:
bikaji-disco-papad u:
bikaji-dry-kachori u:
bikaji-fatafat-bhelpuri u:
bikaji-gol-mathri u:
bikaji-gujarati-mix u:
bikaji-gulab-jamun-tin u:
bikaji-gur-para u:
bikaji-heeng-jeera-moongfali u:
bikaji-hulchul-chana-dal u: u:bikaji-chana-dal
bikaji-jhalmuri u:
bikaji-kaju-katli u:
bikaji-kaju-kismis-mix u: u:bikaji-kaju-mixture
bikaji-kashmiri-mix u:
bikaji-khatta-meetha u: u:bikaji-khatta-meetha-mixture
bikaji-kolkata-chanachur u:
bikaji-krorepati-bhujia u:
bikaji-kuch-kuch u:
bikaji-lite-chiwda u:
bikaji-maida-kaju u:
bikaji-makhan-malai-bhujia u:
bikaji-marwari-sev u:
bikaji-masala-boondi u:
bikaji-masala-kaju u:
bikaji-masala-moongfali u: u:bikaji-peanut-masala
bikaji-mathri u:
bikaji-mel-jol u:
bikaji-methi-para u:
bikaji-millet-bhel u:
bikaji-mini-papad u:
bikaji-mini-samosa u:
bikaji-moong-dal u:
bikaji-murukku-sticks u:
bikaji-namak-para u:
bikaji-namkeen-kaju u:
bikaji-nashta-samosa u:
bikaji-navratan-mix u: u:bikaji-navratan-mixture
bikaji-nimki u:
bikaji-nut-cracker u:
bikaji-paneer-bhujia u:
bikaji-paneer-cube u:
bikaji-pav-bhaji u:
bikaji-peanut-chikki u:
bikaji-plain-boondi u:
bikaji-premium-falahari-mix u:
bikaji-pudina-treat-chips u:
bikaji-punjabi-tadka u:
bikaji-ratlami-sev-chatpata u:
bikaji-rimjhim u:
bikaji-roasted-badam u:
bikaji-roasted-kaju u:
bikaji-salted-moongfali u:
bikaji-shahi-mixture u:
bikaji-shakkar-para u:
bikaji-sidha-sada-bhujia u:
bikaji-soan-papdi u:
bikaji-soan-papdi-manbhavan u:
bikaji-soya-sticks-masala-munch u: u:bikaji-soya-sticks
bikaji-soya-sticks-tomato-bite u:
bikaji-super-papad u:
bikaji-tana-tan-aloo-bhujia u: u:bikaji-aloo-bhujia
bikaji-trail-nut-mix u:
bikaji-trikoni-mathri u:
bikaji-urad-papad u: u:bikaji-papad !moong-200g !udad-200g !masala-200g !bikaji-mini-samosa-200g
bikano-all-in-one-namkeen u:
bikano-all-time-mixture u:
bikano-aloo-bhujia u:
bikano-badam-lachha u:
bikano-bhujia-namkeen-crunchy u:
bikano-boondi u:
bikano-chatak-masala u:
bikano-diet-mixture u:
bikano-dry-petha u:
bikano-gulab-jamun u:
bikano-kaju-dhoda-burfi u:
bikano-kaju-katli u: u:bikano-kaju-katli-box
bikano-khatta-meetha-mix u:
bikano-lajawab-mixture u:
bikano-moong-dal-namkeen u:
bikano-navratan-mixture u:
bikano-paneer-bhujia u:
bikano-shahi-mixture u:
bikano-soan-papdi u:
bikano-spicy-coated-peanuts u:
bikano-tangy-tomato u:
biscuit-britannia-vita-marie u: u:britannia-vita-marie-gold-biscuits
biscuit-cremica-cookies u: !butter-100g !choco-chip-100g !jeera-100g !coconut-100g
biscuit-patanjali-doodh u:
bisleri-off u:bisleri-1l !500ml !250ml !2l !5l !20l-jar !vedica-1l !soda bisleri-1l
bourbon u: !chocolate-rs-10 !chocolate-rs-30 !chocolate-150g !strawberry-rs-10 !orange britannia-bourbon
breakfast-mtr-rava-idli u:
britannia-5050-potazos u:
britannia-cheese-cubes u:
britannia-cheese-spread u:
britannia-cheese-spread-garlic u:
britannia-choco-bread u:
britannia-choco-bun u:
britannia-cream-cheese u:
britannia-croissant-mixed-fruit u: u:britannia-treat-croissant-mixed-fruit
britannia-gobbles-marble-cake u: u:britannia-cake-marble u:britannia-gobbles-cake !choco-rs-10
britannia-good-day-chunkies u:
britannia-jim-jam-pops u:
britannia-milk-bikis-classic u:
britannia-milk-bikis-cream u:
britannia-mozzarella-cheese u:
britannia-nutri-choice-oats-cookies u:
britannia-nutrichoice-5-grain-digestive u:
britannia-pizza-cheese u:
britannia-ragi-cookies u:
britannia-tiger-coconut u: u:biscuit-britannia-tiger-krunch !chocochips-rs-10 !chocochips-rs-20 !milk-rs-10 u:britannia-tiger-krunch-biscuit
britannia-tiger-glucose u: u:britannia-tiger-glucose-biscuits u:tiger !glucose-rs-5 !glucose-rs-10 !krunch-creme-rs-10 !krunch-choco-rs-10 !krunch-coconut-rs-10
britannia-tiger-krunch-chocochips u:
britannia-time-pass-salt u:
britannia-treat u: !chocolate-rs-10 !strawberry-rs-10 !jam-rs-10
britannia-treat-burst u:
britannia-treat-croissant-vanilla u: u:britannia-treat-croissant
britannia-winkin-cow-strawberry-shake u:
britannia-winkin-cow-vanilla-shake u:
bru-jar-off u:bru:instant-200g u:bru:instant-50g u:bru:instant-100g u:bru-instant-coffee:200g u:bru-instant-coffee:100g u:bru-instant-coffee:50g u:bru-instant-coffee-original:200g u:bru-instant-coffee-original:100g u:bru-instant-coffee-original:50g bru-instant-50g
cake-britannia u: !choco-vanilla-rs-10 !tea-cake-rs-10 !fruit-cake-rs-20 !mango-rs-10 !orange-rs-10 !marble-rs-10 !gobbles-rs-10
camlin-glue-stick u:
camlin-mechanical-pencil-klick u:
camlin-scholar-geometry-box u:
catch-biryani-masala u:
catch-chana-masala u:
catch-chicken-masala u:
catch-chole-masala u:
catch-dhania-powder u:
catch-garam-masala u:
catch-hing-asafoetida u: u:catch-hing
catch-jaljeera u:
catch-kasuri-methi u:
catch-kitchen-king u:
catch-meat-masala u:
catch-pani-puri-masala u:
catch-pav-bhaji-masala u:
catch-pink-rock-salt u:
catch-rajma-masala u:
catch-salt-1kg u:
catch-sambar-masala u:
catch-super-garam-masala u:
catch-tea-masala u:
cheese-slice u:dairy-britannia-cheese !spread-180g
ching-s-manchow-instant-soup u: u:chings-secret-manchow-soup
ching-s-secret-chowmein-hakka-noodles-ma u:ching-s-secret-chowmein-hakka-noodles-masala
ching-s-secret-mix-veg-soup u:
ching-s-secret-schezwan-chutney u:
ching-s-secret-veg-hot-and-sour-soup u:
ching-s-sweet-corn-veg-soup u:
chings-secret-hakka-noodles u:
chings-secret-manchurian-instant-noodles u:
chings-secret-schezwan-fried-rice-masala u:
cocoa-powder-weikfield u:
colin-off u:colin:spray-500ml u:colin:glass-cleaner-regular-250ml u:colin:spray-250ml u:colin:glass-cleaner-regular-500ml u:clean-colin-glass:spray-500ml u:clean-colin-glass:spray-250ml colin-500ml
cornitos-nachos-crisps-cheese-and-herbs u:
cornitos-nachos-crisps-sea-salt u:
cornitos-party-mix u:
cornitos-peri-nacho-crisps u:
cornitos-roasted-cashew u:
crax-cheese-off u:crax-cheese-balls
cremica-bourbon u:
cremica-coconut-cookies u:
cremica-jeera-lite u: u:cremica-jeera-biscuits
daawat-rozana-off u:daawat-pack-1kg:rozana-super-5kg u:daawat-pack-1kg:rozana-super-1kg u:rice-daawat-rozana
dairy-paneer-milky-mist u:
dal-makhani-mix-gits u:
dal-tata-sampann-chana u:
dal-tata-sampann-moong u: u:tata-sampann-moong-dal-unpolished
dal-tata-sampann-urad u:
dant-kanti u:
dark-fantasy-bourbon-off u:sunfeast-dark-fantasy-bourbon
dark-fantasy-fills-off u:dark-fantasy:choco-fills-rs-20 u:dark-fantasy:choco-fills-75g u:sunfeast-dark-fantasy-choco-fills
del-monte-baked-beans u:
del-monte-black-olives-sliced u:
del-monte-brewed-vinegar u:
del-monte-classic-blend-tomato-ketchup u: u:sauce-del-monte-ketchup
del-monte-extra-virgin-olive-oil u: u:del-monte-virgin-olive-oil
del-monte-fruit-cocktail u: u:del-monte-fruit-cocktail-tin
del-monte-mustard u:
del-monte-penne-pasta u:
del-monte-pineapple-slices-tin u:
del-monte-pizza-pasta-sauce u: u:del-monte-pizza-sauce
del-monte-red-chilli-sauce u:
del-monte-spaghetti u:
del-monte-sweet-corn-tin u: u:del-monte-whole-kernel-corn
detergent-patanjali u:
dettol-aloe-soap u: u:dettol-aloe-vera-soap
dettol-antiseptic-liquid u: u:dettol-liquid !original-250ml !original-550ml !original-1l !original-120ml dettol-liquid-100ml
dettol-disinfectant-liquid u:
dettol-disinfectant-spray-original u:
dettol-disinfectant-spray-spring-blossom u:
dettol-foaming-handwash u:
dettol-hand-sanitiser u:
dettol-handwash u: !original-200ml !original-750ml !skincare-200ml !cool-200ml !sensitive-200ml !pump-200ml u:dettol-original-handwash u:dettol-original-handwash-refill dettol-handwash-200ml
dettol-handwash-skincare u:
dishwash-patanjali u: !gel-500ml !gel-250ml
doms-bi-colour-pencils u:
doms-colour-pencil u: u:doms-pencil-colour-box
doms-crayons-wax u: u:stat-doms-crayons !12-shades !24-shades !oil-pastel-25
doms-eraser u:
doms-eraser-dust-free u:
doms-fusion-pencil u:
doms-glitter-glue u:
doms-glue-stick u:
doms-groove-pencil u:
doms-jumbo-wax-crayon u:
doms-karbon-pencil u:
doms-modelling-clay u:
doms-neon-pencil u:
doms-painting-kit u:
doms-plastic-crayons u:
doms-poster-colour u:
doms-sharpener u:
doms-sketch-pens u:
doms-smart-kit u:
doms-white-glue u:
doms-x1-pencil u:
doms-zoom-pencil u:
doritos-nacho-off u:doritos:nacho-cheese-rs-20 u:doritos:nacho-cheese-rs-50 u:doritos-nacho-cheese:90g u:doritos-nacho-cheese:44g u:doritos-nacho-cheese-tortilla-chips:90g u:doritos-nacho-cheese-tortilla-chips:44g doritos-nacho-cheese-10
dosa-mix u:gits-dosa-instant-mix u:breakfast-gits-dosa
eastern-biryani-masala u:
eastern-black-pepper-powder u:
eastern-chilli-chicken-masala u:
eastern-chilli-powder u:
eastern-coriander-powder u:
eastern-cumin-powder u:
eastern-egg-masala u:
eastern-hing-powder u:
eastern-kashmiri-mirch-powder u:
eastern-meat-masala u:
eastern-mutton-masala u:
eastern-rasam-powder u:
erina-ep-powder u:
everest-garam-masala-off u:everest-garam !100g everest-garam-masala-100g
everest-raita-off u:raita-masala:everest-50g
farmley-berry-mix u:
farmley-chia-seeds u:
farmley-pumpkin-seeds u:
farmley-trail-mix u:
fortune-arhar-dal u: u:fortune-dal !toor-1kg !moong-1kg !chana-1kg !masoor-1kg !urad-1kg
fortune-biryani-special-basmati-rice u: u:fortune-biryani-special-basmati
fortune-chakki-atta-5kg u: !multigrain-5kg !sharbati-5kg !diabetes-5kg !chakki-fresh u:fortune-chakki-fresh-atta fortune-chakki-atta-5kg fortune-chakki-fresh-atta-10kg fortune-chakki-fresh-atta-1kg
fortune-chana-dal u:
fortune-everyday-basmati-rice u: u:rice-fortune-everyday
fortune-kabuli-chana u:
fortune-kala-chana u:
fortune-maida u:
fortune-masoor-malka u:
fortune-moong-dal u:
fortune-rajma u:
fortune-rozana-basmati-rice u: u:fortune-basmati !everyday-1kg !everyday-5kg !biryani-special-1kg !biryani-special-5kg
fortune-sharbati-atta u:
fortune-soya-chunks u:
fortune-soya-chunks-mini u:
fortune-sugar u:
frooti-off u:frooti:mango-1.2l u:frooti:mango-600ml u:frooti-mango:1.2l u:frooti-mango:600ml
frooti-tetra-off u:frooti:mango-rs-10 u:frooti:mango-200ml u:frooti-mango:200ml u:frooti-mango:160ml u:frooti-mango-tetra:200ml u:frooti-mango-drink:160ml u:parle-agro-frooti-mango:200ml frooti-200ml
funfoods-veg-mayo-off u:sauce-funfoods:veg-875g u:sauce-funfoods:veg-250g u:funfoods-veg-mayonnaise u:sauce-dr-oetker-mayo:veg-mayo-875g u:sauce-dr-oetker-mayo:veg-mayo-275g
garam-masala-mdh u: !deggi-mirch mdh-garam-masala-100g
girnar-cardamom-instant-chai-premix u: u:girnar-chai-premix-cardamom
girnar-cardamom-premix u:
girnar-chai-premix-masala u: u:girnar-instant-masala-chai u:girnar-masala-chai-premix
girnar-desi-kahwa-green-tea u: u:girnar-desi-kahwa-tea-bags
girnar-ginger-premix u:
girnar-green-tea u:
girnar-green-tea-honey-lemon u:
girnar-jeera-lime-green-tea u:
girnar-kashmiri-kahwa u:
girnar-lemon-black-tea u:
girnar-lemon-green-tea u:
girnar-low-sugar-masala-premix u:
girnar-royal-cup-tea u:
girnar-tulsi-green-tea u:
gits-aloo-matar-ready u:
gits-dahi-vada-mix u: u:vada-mix-gits
gits-khaman-dhokla-mix u: u:gits-khaman-instant-mix u:gits-khaman-mix
gits-khatta-dhokla u: u:gits-dhokla-instant-mix
gits-masala-rice u:
gits-medu-vada-mix u:
gits-rabdi-mix u:
gits-rasgulla-instant-mix u: u:gits-rasgulla-mix
gits-rava-dosa-mix u:
gits-rava-idli-mix u:
gits-rice-idli u:
gits-upma-mix u:
gits-vermicelli-kheer u: u:gits-kheer-instant-mix u:gits-kheer-mix
gopal-bhavnagari-gathiya u:
gopal-chana-dal u:
gopal-chana-jor u:
gopal-cristos-salted u:
gopal-farali-chivda u:
gopal-gathiya u:
gopal-lemon-chilli u:
gopal-masala-sev-murmura u:
gopal-moong-dal u:
gopal-nylon-chivda u:
gopal-nylon-sev u:
gopal-peanuts u:
gopal-rajasthani-bhujia-sev u:
gopal-ratlami-sev u:
gopal-sev u:
gopal-sev-murmura u:
gopal-tikha-gathiya u:
gopal-tikha-mitha-mix u:
gopal-tomato-cup u:
gopal-tomato-munchies u:
gopal-vanela-gathiya u:
gulab-jamun-tin-gits u:
haldiram-all-in-one u:
haldiram-aloo-bhujia-200g u:aloo-bhujia !original-200g !original-400g !original-40g !lite-200g !masala-200g u:snack-haldiram-bhujia-sev-mini haldiram-aloo-bhujia-200g haldiram-aloo-bhujia-10
haldiram-aloo-lachha u:
haldiram-bhujia-sev u: u:haldiram-s-sev-bhujia-family-pack u:haldiram-bhujia !bhujia-sev-200g !bhujia-sev-400g !bhujia-sev-1kg !bhujia-sev-40g !aloo-bhujia-200g !bikaneri-bhujia-200g !moong-dal-200g !moong-dal-bhujia u:haldiram-sev-namkeen
haldiram-bikaneri-bhujia u:
haldiram-chana-jor u:
haldiram-corn-mix u:
haldiram-dal-biji u:
haldiram-dry-fruit-mixture u:
haldiram-gulab-jamun-tin u: u:snack-haldiram-gulab-jamun-tin
haldiram-kaju-katli-box u: u:snack-haldiram-kaju-katli
haldiram-kaju-mix u: u:haldiram-s-kashmiri-mixture
haldiram-kesar-peda u:
haldiram-khatta-meetha-mix u: u:haldiram-khatta-meetha haldiram-khatta-meetha-10
haldiram-mathri u:
haldiram-mini-samosa u:
haldiram-mixture u:
haldiram-moong-dal-200g u:haldiram-moong-dal haldiram-moong-dal-200g haldiram-moong-dal-10
haldiram-mysore-pak-box u:
haldiram-rasgulla-tin u: u:snack-haldiram-rasgulla-tin
haldiram-rasmalai-tin u:
haldiram-s-agra-taj-petha u:
haldiram-s-boondi u:
haldiram-s-chai-puri u:
haldiram-s-chana-nuts u: u:haldiram-s-tasty-nuts
haldiram-s-chatpata-dal u:
haldiram-s-farali-chiwda u:
haldiram-s-fatafat-bhel u:
haldiram-s-golden-mixture u:
haldiram-s-lemon-bhel u:
haldiram-s-mathura-peda u:
haldiram-s-mini-bhakarwadi u:
haldiram-s-mini-kaju-katli u:
haldiram-s-orange-burfee u:
haldiram-s-patisa u:
haldiram-s-punjabi-choley u: u:haldiram-s-ready-chole-masala
haldiram-s-soan-cake u:
haldiram-s-soan-papdi-desi-ghee u:
haldiram-soan-papdi u:
haldirams-lite-chiwda u: u:haldiram-s-lite-mixture
happilo-afghani-seedless-black-raisins u: u:happilo-afghani-black-raisins
happilo-arabian-dates u: u:happilo-premium-dates
happilo-black-raisins u:
happilo-blueberry-and-cranberry-mix u:
happilo-cranberries-dried u:
happilo-flax-seeds u:
happilo-green-raisins u: u:happilo-premium-raisins
happilo-inshell-walnut u:
happilo-international-healthy-nutmix u: u:happilo-premium-international-nutmix
happilo-premium-californian-almonds u:
happilo-premium-cashews u:
happilo-premium-pistachios u:
happilo-premium-walnut-kernels u:
happilo-pumpkin-seeds u:
happilo-roasted-salted-almonds u:
happilo-roasted-salted-pistachios u:
happilo-salted-cashews u:
happilo-sliced-cranberries u:
happilo-smoked-almond-cashew-mix u:
happilo-sunflower-seeds u:
happilo-trail-mix u: !berries-200g !nuts-seeds-200g
himalaya-almond-and-rose-soap u:
himalaya-aloe-vera-face-gel u:
himalaya-aloe-vera-gel u:
himalaya-anti-dandruff-shampoo u:
himalaya-anti-hair-fall-bhringaraja-sham u:himalaya-anti-hair-fall-bhringaraja-shampoo
himalaya-anti-hair-fall-hair-oil u:
himalaya-anti-hairfall-shampoo u:
himalaya-baby-gift-pack u:
himalaya-baby-hair-oil u:
himalaya-baby-laundry-wash u:
himalaya-baby-lotion u:
himalaya-baby-massage-oil u:
himalaya-baby-prickly-heat-powder u:
himalaya-clear-complexion-day-cream u:
himalaya-cold-balm u:
himalaya-complete-care u:
himalaya-cucumber-and-coconut-soap u:
himalaya-cystone-tablets u:
himalaya-dark-spot-clearing-turmeric-fac u:himalaya-dark-spot-clearing-turmeric-face-wash u:himalaya-dark-spot-clearing-face-wash
himalaya-diabecon u:
himalaya-diabecon-ds u:
himalaya-diaper-rash-cream u:
himalaya-diarex u:
himalaya-erina-ep-dog-conditioner u:
himalaya-gasex u:
himalaya-gentle-baby-shampoo u: u:himalaya-baby-shampoo
himalaya-gentle-baby-wipes u: u:himalaya-baby-wipes
himalaya-gentle-exfoliating-apricot-scru u:himalaya-gentle-exfoliating-apricot-scrub
himalaya-gentle-shampoo u:
himalaya-hair-cream u:
himalaya-healthy-pet-food-puppy u:
himalaya-honey-and-cream-soap u: u:himalaya-honey
himalaya-koflet-ginger-lozenges u:
himalaya-koflet-lozenges u: u:koflet-lozenges
himalaya-liv-52 u: u:health-liv52 !ds-60
himalaya-liv-52-ds u:
himalaya-men-intense-oil-clear-lemon-fac u:himalaya-men-intense-oil-clear-lemon-face-wash
himalaya-men-pimple-clear-neem-face-wash u: u:himalaya-face-wash-neem-men u:himalaya-men-pimple-clear-face-wash
himalaya-men-power-glow-face-wash u:
himalaya-mentat u:
himalaya-moisturising-cream u:
himalaya-moisturizing-aloe-vera-face-was u:himalaya-moisturizing-aloe-vera-face-wash
himalaya-natural-glow-kesar-face-wash u:
himalaya-neem-and-turmeric-soap u:
himalaya-oil-clear-face-wash u:
himalaya-pilex-forte u:
himalaya-purifying-neem-mask u:
himalaya-purifying-neem-pack u:
himalaya-purifying-neem-scrub u:
himalaya-quista-kidz-chocolate u:
himalaya-refreshing-baby-soap u:
himalaya-rich-cocoa-butter-lip-care u:
himalaya-rumalaya u:
himalaya-rumalaya-gel u:
himalaya-septilin u:
himalaya-septilin-syrup u:
himalaya-shatavari-tablets u:
himalaya-sparkling-white-toothpaste u:
himalaya-speman-tablets u:
himalaya-sun-protect-orange-lip-care u:
himalaya-tan-removal-orange-face-wash u:
himalaya-total-care-baby-pants u: u:himalaya-total-care-baby-pants-large u:himalaya-total-care-baby-pants-medium
himalaya-triphala-tablets u:
himalaya-tulasi u: u:himalaya-tulasi-tablets
himalaya-under-eye-cream u:
honey-patanjali u:
jabsons-bajra-khakhra u:
jabsons-banana-chips u:
jabsons-banana-chips-black-pepper u:
jabsons-chana-jor u:
jabsons-chikki-peanut-gud u:
jabsons-coconut-crunch u:
jabsons-haldi-chana u:
jabsons-mathri u:
jabsons-peanut-brittle u:
jabsons-peanuts-black-pepper u:
jabsons-potato-chips u:
jabsons-roasted-chana-hing-jeera u:
jabsons-roasted-peanuts-chilli-garlic u:
jabsons-roasted-peanuts-classic-salted u:
jabsons-roasted-peanuts-hing-jeera u:
jabsons-roasted-peanuts-masala u:
jabsons-salted-sabudana-mix u:
jabsons-soya-sticks-chinese-chatka u:
jabsons-soya-sticks-tangy-tomato u:
jabsons-tandoori-cashew u:
jabsons-thai-sweet-chilli-roasted-peanut u:jabsons-thai-sweet-chilli-roasted-peanuts
jabsons-tikka-masala-coated-peanuts u:
jabsons-til-gud-chikki u:
jalebi-mix-gits u:
jim-jam u: !original-rs-10 !strawberry-rs-10 !orange-rs-10 !choco-rs-10 u:britannia-jim-jam-biscuits
jim-jam-off u:jim-jam:original-rs-10 u:britannia-treat-jim-jam
kissan-jam-off u:kissan-jam:mixed-fruit-90g u:kissan-jam:mixed-fruit-500g u:kissan-jam:mixed-fruit-1kg u:kissan-jam:mixed-fruit-200g u:spread-kissan-jam-mixfruit:200g u:spread-kissan-jam-mixfruit:500g u:spread-kissan-jam-mixfruit:100g u:spread-kissan-jam-mixfruit:700g kissan-jam-200g
kissan-ketchup-off u:kissan-ketchup:fresh-tomato-1kg u:kissan-ketchup:fresh-tomato-200g u:kissan-ketchup:fresh-tomato-500g u:sauce-kissan-ketchup-pouch:bottle-500g u:sauce-kissan-ketchup-pouch:bottle-950g kissan-ketchup-500g
kurkure-chilli-chatka-off u:kurkure-chilli-chatka:90g kurkure-chilli-chatka-10 kurkure-chilli-chatka-5 kurkure-chilli-chatka-20
kurkure-masala-off u:kurkure:masala-munch-rs-5 u:kurkure:masala-munch-rs-50 u:kurkure:masala-munch-rs-10 u:kurkure:masala-munch-rs-20 kurkure-masala-40g kurkure-masala-munch-10 kurkure-masala-munch-5 kurkure-masala-munch-20
kurkure-solid-masti-off u:kurkure:solid-masti-rs-20 u:kurkure-solid-masti-mast-masala kurkure-solid-masti-10 kurkure-solid-masti-5
kwality-brownie-off u:kwality-walls-choco-brownie-fudge
lakme-eyebrow-pencil u:
lakme-forever-matte-lipstick u:
lakme-mascara-eyeconic u:
lakme-primer-lipstick u:
lays-cream-onion-off u:lays-classic:cream-onion-rs-20 u:lays-classic:american-style-cream-onion lays-american-style-cream-onion-10 lays-american-style-cream-onion-5 lays-american-style-cream-onion-20
lays-magic-masala-off u:lays-classic:magic-masala-rs-50 u:lays-classic:magic-masala-rs-20 u:lays-classic:magic-masala-rs-10 u:lays-magic-masala:52g u:lays-magic-masala:90g lays-magic-masala-26g lays-magic-masala-10 lays-magic-masala-5 lays-magic-masala-20
lemon-pickle-priya u: u:priya-lemon-pickle
lip-balm-nivea u:
little-hearts-off u:little-hearts !rs-10
mad-angles-achaari-off u:bingo:mad-angles-achaari-masti-rs-10 u:bingo:mad-angles-achaari-masti-rs-20 u:bingo-mad-angles-achaari-masti bingo-mad-angles-50g bingo-mad-angles-achaari-masti-10 bingo-mad-angles-achaari-masti-5 bingo-mad-angles-achaari-masti-20
maggi-masala-off u:maggi-70:masala-rs-12 u:maggi-70:masala-70g u:maggi-70:masala-rs-5 u:maggi-2-minute-masala:70g maggi-masala-70g
maggi-special-off u:maggi-70:special-masala-70g u:maggi-special-masala
mamaearth-aloe-vera-gel u:
mamaearth-gentle-cleansing-shampoo-for-b u:mamaearth-gentle-cleansing-shampoo-for-babies
mamaearth-honey-malai-face-wash u:
mamaearth-mineral-based-sunscreen u:
mamaearth-onion-hair-mask u:
mamaearth-rice-water-shampoo u:
mamaearth-rosemary-anti-hair-fall-condit u:mamaearth-rosemary-anti-hair-fall-conditioner
mamaearth-ubtan-face-wash u:
mamaearth-vitamin-c-face-serum u:
mamaearth-vitamin-c-face-wash u:
mamaearth-vitamin-c-sleeping-mask u:
mango-bite u:
mapro-amla-ginger-squash u:
mapro-black-currant-crush u:
mapro-blueberry-crush u:
mapro-guava-crush u:
mapro-khus-sharbat u:
mapro-kiwi-crush u:
mapro-lemon-barley-water u:
mapro-litchi-crush u:
mapro-pineapple-crush u:
mapro-rose-sharbat u:
mapro-strawberry-crush u:
mapro-tomato-ketchup u:
marie-gold u: !oats-250g !original !milk !light !fibre u:britannia-marie-gold-biscuits britannia-marie-gold
mccain-super-wedges u:
mdh-amchur-powder u:
mdh-black-pepper-powder u:
mdh-butter-chicken-masala u:
mdh-chaat u: u:mdh-chaat-masala
mdh-chana-masala u: mdh-chana-masala-100g
mdh-chilli-paneer-masala u:
mdh-chutney-podina-masala u:
mdh-curry-powder u:
mdh-dahivada-raita-masala u:
mdh-dal-makhani-masala u:
mdh-deggi-mirch u:
mdh-dhania-powder u:
mdh-haldi-powder u:
mdh-jeera-powder u:
mdh-kashmiri-mirch u: u:mdh-kashmiri-chilli-powder mdh-kashmiri-mirch-100g
mdh-kitchen-king u:
mdh-meat-masala u:
mdh-pani-puri-masala u:
mdh-pav-bhaji u: !chole-100g !chana-100g !rajma-100g !sabji-100g !kitchen-king-100g !chicken-100g !meat-100g !biryani-50g !sambhar-100g !chunky-chaat-100g !tea-masala-100g !jaljeera-100g !dal-makhani-100g !mdh-chole !mdh-chana !mdh-rajma !mdh-sabji !mdh-kitchen-king !mdh-chicken !mdh-meat !mdh-biryani !mdh-sambhar !mdh-chunky-chaat !mdh-tea-masala !mdh-jaljeera !mdh-dal-makhani
mdh-podi-masala u:
mdh-pongal-bhath-masala u:
mdh-puliogre-masala u:
mdh-rasam-powder u:
mdh-shahi-paneer-masala u: u:mdh-paneer-masala
mdh-tandoori-chicken-masala u:
mdh-vangi-bhath-masala u:
mdh-white-pepper-powder u:
milk-bikis u: u:britannia-milk-bikis-biscuits britannia-milk-bikis
milkmaid-off u:milkmaid !pouch-200g !tube-100g !mini
milky-mist-badam-shrikhand u:
milky-mist-butter u:
milky-mist-butterscotch-milk-shake u:
milky-mist-cheese u:
milky-mist-cheese-block u:
milky-mist-cheese-cubes u:
milky-mist-chocolate-milk-shake u:
milky-mist-condensed-milk u:
milky-mist-dairy-whitener u:
milky-mist-greek-yogurt u:
milky-mist-high-protein-paneer u:
milky-mist-khoya u:
milky-mist-lassi u:
milky-mist-mango-shrikhand u: u:milky-mist-shrikhand
milky-mist-mozzarella u:
milky-mist-probiotic-curd u:
milky-mist-skyr-yogurt u:
milky-mist-strawberry-milk-shake u:
milky-mist-vanilla-milk-shake u:
milton-aqua-bottle u: u:milton-aqua-bottle-1l
milton-casserole u:
milton-jug u:
milton-kids-water-bottle u:
milton-stainless-steel-bottle u:
milton-thermosteel-water-bottle-aqua u:
milton-tiffin-box u:
milton-tiffin-box-steel u:
milton-water-bottle-steel u:
moms-magic-cashew-off u:biscuit-sunfeast-moms-magic-cashew
mother-dairy-full-cream-milk u: u:mother-dairy-full-cream-milk-pouch
mother-dairy-toned-milk u: u:mother-dairy-toned-milk-pouch u:milk-motherdairy !toned-500ml !toned-1l !full-cream-500ml !double-toned-500ml !cow-milk-500ml
mother-s-recipe-achari-chicken-masala u:
mother-s-recipe-andhra-gongura-pickle u:
mother-s-recipe-bhelpuri-chutney u:
mother-s-recipe-biryani-masala u:
mother-s-recipe-chaat-masala u:
mother-s-recipe-chana-masala-papad u:
mother-s-recipe-chhole-masala u:
mother-s-recipe-chicken-curry-mix u:
mother-s-recipe-chicken-masala u:
mother-s-recipe-crushed-mixed-pickle u:
mother-s-recipe-garlic-papad u:
mother-s-recipe-ginger-pickle-with-garli u:mother-s-recipe-ginger-pickle-with-garlic
mother-s-recipe-gongura-pickle u:
mother-s-recipe-green-chilli-pickle u:
mother-s-recipe-gujarati-gorkeri-pickle u:
mother-s-recipe-karnataka-cut-mango-pick u:mother-s-recipe-karnataka-cut-mango-pickle
mother-s-recipe-lime-pickle u:
mother-s-recipe-lime-pickle-hot u:
mother-s-recipe-lime-pickle-mild u:
mother-s-recipe-lime-pickle-sweet u:
mother-s-recipe-madras-curry-powder u:
mother-s-recipe-mango-pickle u:
mother-s-recipe-meat-masala u:
mother-s-recipe-mild-mango-pickle u:
mother-s-recipe-moong-papad u:
mother-s-recipe-pepper-papad u:
mother-s-recipe-punjabi-masala-papad u:
mother-s-recipe-punjabi-mixed-pickle u:
mother-s-recipe-rice-papad u:
mother-s-recipe-soya-sauce u:
mother-s-recipe-stuffed-red-chilli-pickl u:mother-s-recipe-stuffed-red-chilli-pickle
mother-s-recipe-tamarind-date-chutney u:
mothers-recipe u: !mixed-veg !mango !lime !green-chilli !garlic !punjabi-mango !gujarati-chhundo
mothers-recipe-ready-mix-dhokla u: !instant
mothers-recipe-ready-paste-ginger-garlic u:
mothers-recipe-tamarind-paste u:
mtr-3-minute-poha u:
mtr-3-minute-upma u:
mtr-badam-drink-mix u:
mtr-chana-masala u:
mtr-chana-masala-ready-to-eat u:
mtr-chilli-powder u:
mtr-coriander-powder u:
mtr-dal-fry-ready-to-eat u: u:mtr-dal-fry-ready
mtr-dal-makhani-ready-to-eat u: u:mtr-ready-to-eat-dal-makhani u:dal-makhani-ready-mtr
mtr-garam-masala u:
mtr-hing-powder u:
mtr-idli-dosa-chutney-powder u:
mtr-idli-karam-podi u:
mtr-instant-vada-mix u: u:mtr-vada-mix
mtr-jeera-powder u:
mtr-jeera-rice-ready u:
mtr-kandi-podi u:
mtr-karivepaku-podi u:
mtr-lemon-rice u: u:mtr-lemon-rice-mix
mtr-lime-pickle u:
mtr-mango-pickle u:
mtr-mango-thokku u:
mtr-masala-rice-ready u:
mtr-mix-veg-curry-ready u:
mtr-mixed-vegetable-pickle u:
mtr-multigrain-dosa u:
mtr-mysore-pak u:
mtr-palak-paneer-ready-to-eat u: u:mtr-palak-paneer-ready
mtr-paneer-butter-masala-ready u: u:paneer-butter-masala-ready-mtr
mtr-paneer-makhani-ready u:
mtr-pav-bhaji-ready-to-eat u:
mtr-pongal u: u:mtr-pongal-mix
mtr-pulao-masala u: u:mtr-pulao-mix
mtr-puliogare-mix u: u:mtr-puliogare-powder
mtr-puliogare-paste u:
mtr-ragi-dosa-mix u:
mtr-rajma-masala u: u:mtr-rajma-masala-ready u:mtr-ready-to-eat-rajma
mtr-rasam-powder u: u:rasam-powder-mtr
mtr-rava-dosa-mix u:
mtr-rice-idli-mix u:
mtr-sambar-mix u:
mtr-sambar-powder u: u:sambar-powder-mtr
mtr-sambar-rice-ready u:
mtr-spicy-sambar-powder u:
mtr-tomato-pickle u:
mtr-tomato-rice u: u:tomato-rice-mix-mtr
mtr-turmeric-powder u:
mtr-upma-mix u:
mtr-uttapam-mix u:
mtr-vangi-bhath-powder u:
mtr-veg-pulao-ready u:
mtr-vermicelli-payasam-mix u:
mtr-vermicelli-roasted u:
mtr-vermicelli-seviyan u:
nescafe-sunrise-off u:coffee-nescafe-sunrise u:tea-sunrise-chicory
nice-time u: u:britannia-nice
nivea u: !soft-light-moisturiser-100ml !body-lotion-nourishing-120ml !lip-balm !men-face-wash-100g nivea-creme-50ml
nivea-aloe-protection-body-lotion u:
nivea-body-lotion-aloe-hydration u:
nivea-body-lotion-cocoa-nourish u: u:nivea-body-lotion-cocoa
nivea-body-milk u:
nivea-express-hydration-body-lotion u:
nivea-frangipani-and-oil-shower-gel u:
nivea-lip-balm-strawberry u:
nivea-men-all-in-one-face-wash u:
nivea-men-cool-kick-roll-on u:
nivea-men-cream u:
nivea-men-dark-spot-reduction-face-wash u: u:nivea-men-dark-spot-face-wash
nivea-men-deodorant u:
nivea-men-fresh-deo u:
nivea-men-oil-control-face-wash u:
nivea-milk-delights-rose-face-wash u:
nivea-milk-delights-saffron-face-wash u:
nivea-pearl-and-beauty-roll-on u:
nivea-pearl-deo u:
nivea-sensitive-shaving-foam u: u:nivea-men-shaving-foam
nivea-waterlily-and-oil-shower-gel u:
nutraj-arabian-dates u:
nutraj-black-pepper u:
nutraj-black-raisins u:
nutraj-california-walnut-kernels u:
nutraj-cashew-nuts u:
nutraj-chia-seeds u:
nutraj-dried-cranberries u:
nutraj-dry-dates u:
nutraj-kishmish u:
nutraj-long-raisins u:
nutraj-premium-cashews u: u:nutraj-premium-kaju
nutraj-pumpkin-seeds u:
nutraj-round-raisins u:
nutraj-sunflower-seeds u:
nutraj-walnut-kernels u:
nutraj-white-sesame-seeds u:
oil-ghee-milky-mist u:
oil-kachi-ghani u:patanjali-kachi-ghani-mustard-oil
oil-patanjali-soya u:
oil-patanjali-sunflower u:
organic-india-moong-dal u:
parle-choco-fills-hide-and-seek u:
parle-coconut-cookies u:
parle-g u: !gold-100g !gold-200g !milk-shakti !original !milk-plus parle-g-chhota parle-g-bada
parle-g-gold u: u:parle-g-gold-biscuits
parle-kismi-cinnamon-biscuit u:
parle-orange-bite u:
parle-premium-rusk u: u:rusk-parle !elaichi-rs-10 !elaichi-200g !milk-rs-10 u:parle-rusk-biscuits
patanjali-aastha-dhoop u:
patanjali-aastha-kapoor u:
patanjali-agarbatti-lavender u:
patanjali-agarbatti-rose u:
patanjali-agarbatti-sandal u:
patanjali-amla-candy u:
patanjali-amla-chatpata-candy u: u:patanjali-amla-chatpata
patanjali-amla-murabba u:
patanjali-arhar-dal u:
patanjali-atta-doodh-rusk u:
patanjali-atta-noodles u:
patanjali-atta-noodles-chatpata u:
patanjali-atta-noodles-masala u:
patanjali-badam-pak u:
patanjali-basmati-chawal u:
patanjali-bel-candy u:
patanjali-bel-murabba u:
patanjali-besan u:
patanjali-brahmi-sharbat u:
patanjali-cashew-cookies u:
patanjali-chaat-masala u:
patanjali-chana-dal u:
patanjali-cheeni u:
patanjali-chhole-masala u:
patanjali-choco-flakes u:
patanjali-chyawanprash u:
patanjali-coconut-oil u:
patanjali-crack-heal-cream u:
patanjali-crunchy-coconut-cookies u:
patanjali-daliya u:
patanjali-dant-kanti-junior u: u:patanjali-dant-kanti-junior-toothpaste
patanjali-dant-kanti-medicated-toothpast u:patanjali-dant-kanti-medicated-toothpaste
patanjali-dant-kanti-natural-toothpaste u: u:patanjali-dant-kanti-toothpaste u:patanjali-dant-kanti-natural
patanjali-dant-manjan u:
patanjali-dhania-powder u:
patanjali-digestive-biscuit u:
patanjali-doodh-atta u:
patanjali-garam-masala u:
patanjali-ghee-500ml u: u:patanjali-cow-ghee-jar
patanjali-giloy-juice u:
patanjali-gonyle-floor-cleaner u:
patanjali-gulkand u:
patanjali-haldi-powder u:
patanjali-harad-murabba u:
patanjali-hawan-samagri u:
patanjali-herbal-handwash u:
patanjali-herbal-mehndi u:
patanjali-hing u:
patanjali-instant-noodles u:
patanjali-isabgol-bhusi u:
patanjali-jeera-biscuits u:
patanjali-kabuli-chana u:
patanjali-kali-mirch-papad u:
patanjali-karela-amla-juice u:
patanjali-kesh-kanti-amla-hair-oil u:
patanjali-kesh-kanti-tel u:
patanjali-khus-sharbat u:
patanjali-lauki-amla-juice u:
patanjali-lemon-body-cleanser u:
patanjali-lemon-honey-face-wash u:
patanjali-lime-pickle u:
patanjali-maida u:
patanjali-malai-sev u:
patanjali-mixed-pickle u:
patanjali-mogra-body-cleanser u:
patanjali-multani-mitti-face-pack u:
patanjali-nariyal-biscuits u:
patanjali-navratan-mixture u:
patanjali-oats u:
patanjali-pachak-anardana-goli u:
patanjali-pachak-hing-goli u:
patanjali-pachak-jaljeera u:
patanjali-papad u:
patanjali-poha u:
patanjali-rajma u:
patanjali-rock-salt u:
patanjali-rolled-oats u:
patanjali-rose-body-cleanser u:
patanjali-rose-face-wash u:
patanjali-rose-syrup u:
patanjali-sabzi-masala u:
patanjali-saundarya u:
patanjali-saundarya-face-wash u:
patanjali-shilajit u:
patanjali-special-chyawanprash u:
patanjali-thandai-powder u:
patanjali-youvan-gold u:
pc-himalaya-lip-balm u: !strawberry !cherry !honey
pc-himalaya-neem-face-wash u: u:himalaya-facewash !purifying-neem-50ml !purifying-neem-100ml !purifying-neem-150ml !oil-clear-lemon-100ml !gentle-exfoliating-walnut-100ml !clear-complexion-100ml !moisturising-aloe-100ml !fresh-start-oil-clear
pickle-patanjali u: !mango-500g !mango-1kg !lime-500g !mixed-500g !green-chilli-500g
pizza-sauce u:veeba-herby-tomato-pasta-sauce u:veeba-pasta-and-pizza-sauce u:veeba-pizza-pasta-sauce
priya-aam-chutney u:
priya-amla-pickle u:
priya-butter-chicken-masala u:
priya-chaat-masala u:
priya-chicken-65-masala u:
priya-chicken-masala u:
priya-chilli-chicken-masala u:
priya-garam-masala u:
priya-ginger-pickle u:
priya-gongura-pickle u:
priya-korma-masala u:
priya-mango-avakaya-pickle u: u:priya-avakaya-pickle u:priya-aam-achar
priya-mango-thokku u:
priya-mixed-vegetable-pickle u: u:priya-mixed-achar
priya-mutton-rogan-josh-masala u:
priya-noodles-pasta-masala u:
priya-pulihora-paste u: u:priya-pulihora-mix
priya-quick-millet-upma u:
priya-rasam-powder u:
priya-sambar-powder u:
priya-tandoori-chicken-masala u:
priya-tomato-pickle u:
pure-magic u:
ramdev-biryani-masala u:
ramdev-chaat-masala u:
ramdev-chicken-masala u:
ramdev-chole-masala u:
ramdev-dalwada-instant-mix u:
ramdev-dhokla-instant-mix u:
ramdev-garam-masala u:
ramdev-gulab-jamun-instant-mix u:
ramdev-handvo-instant-mix u:
ramdev-idli-instant-mix u:
ramdev-khaman-instant-mix u:
ramdev-kitchen-king-masala u: u:ramdev-kitchen-king
ramdev-meat-masala u:
ramdev-panipuri-masala u:
ramdev-pav-bhaji-masala u:
ramdev-sambar-masala u:
ramdev-shahi-paneer-masala u:
ramdev-strong-hing u: u:ramdev-hing u:ramdev-hing-premium
rasgulla-tin-gits u:
real-mixed-off u:real-juice:mixed-fruit-200ml u:real-fruit-power-mixed:200ml
red-label-off u:tea-redlabel-250g:500g u:tea-redlabel-250g:250g u:tea-redlabel-250g:red-label u:tea-redlabel-250g:100g u:tea-redlabel-250g:1kg red-label-250g
sauce-veeba-peri-peri u: !chipotle-250g !garlic-250g !mint-mayo-250g
smith-jones-ginger-garlic-paste u:
snack-bikaji-rasgulla u: !gulab-jamun-1kg !soan-papdi-250g
snack-bikano-bhujia-sev u:
snack-haldiram-bhel u:
soulfull-ragi-bites-choco u: u:tata-soulfull-choco-ragi-bites u:tata-soulfull-ragi-bites
spice-aachi-chicken u: u:aachi-masala !sambar-100g !rasam-100g !chicken-100g !biryani-50g !fish-fry-50g !sambar-200g
spice-aachi-rasam u:
spice-aachi-sambar u:
spice-catch-black-pepper u: u:catch-black-pepper-powder
spice-catch-chaat u: u:catch-chatpata-chat-masala catch-chaat-masala-100g
spice-catch-haldi u:
spice-catch-jeera u: u:catch-jeera-powder
spice-catch-mirch u: u:catch-red-chilli-powder
spice-eastern-chicken u:
spice-eastern-fish-masala u:
spice-eastern-garam u:
spice-eastern-sambar u:
spice-eastern-turmeric u:
spice-mdh-chicken-masala u:
spice-mdh-hing u:
spice-mdh-sambhar u: mdh-sambhar-100g
spice-mothers-recipe-garam u:
spice-mothers-recipe-sambar u:
spice-ramdev-dhaniya u:
spice-ramdev-haldi u: u:ramdev-turmeric-powder
spice-ramdev-mirch u:
spice-suhana-biryani u:
spice-suhana-pav-bhaji u:
spice-tata-sampann-chaat u:
spice-tata-sampann-dhaniya u:
spice-tata-sampann-garam u:
spice-tata-sampann-mirch u:
spice-tata-sampann-pavbhaji u:
spread-patanjali-jam u:
sprite-off u:sprite:2.25l u:sprite:2l u:sprite:1.25l u:sprite:750ml u:sprite:250ml u:sprite:600ml u:sprite-lemon-lime:2l u:sprite-lemon-lime:250ml u:sprite-lemon-lime:750ml u:sprite-lemon:2.25l u:sprite-lemon:250ml u:sprite-lemon:750ml sprite-750ml
suhana-achar-masala u:
suhana-chaat-masala u:
suhana-chai-masala u:
suhana-chhole-masala u:
suhana-chicken-biryani-mix u:
suhana-chicken-gravy-mix u:
suhana-chicken-masala u:
suhana-chicken-tikka-masala u:
suhana-dhaniya-powder u:
suhana-garam-masala u:
suhana-haldi-powder u:
suhana-hing u:
suhana-instant-khaman-dhokla-mix u:
suhana-kanda-lasun-masala u:
suhana-kashmiri-mirch-powder u:
suhana-kesar-milk-masala u:
suhana-kitchen-king-masala u: u:suhana-kitchen-king
suhana-meat-masala u:
suhana-mirchi-powder u:
suhana-misal-masala u:
suhana-mutter-paneer-mix u:
suhana-palak-paneer-mix u:
suhana-paneer-butter-masala-mix u:
suhana-paneer-chilli-mix u:
suhana-panipuri-masala u:
suhana-sabji-masala u:
suhana-sambar-masala u:
surf-matic-liq-off u:surf-excel-matic-front-load-liquid
taj-mahal-tea-off u:brooke-bond-taj-mahal-tea:500g u:brooke-bond-taj-mahal-tea:250g u:taj-mahal-tea-rich-and-flavourful:500g u:taj-mahal-tea-rich-and-flavourful:250g u:brooke-bond-taj-mahal:500g u:brooke-bond-taj-mahal:1kg u:brooke-bond-taj-mahal:250g u:taj-mahal-tea-leaf:500g u:taj-mahal-tea-leaf:250g taj-mahal-250g
tamarind-paste-priya u:
tata-coffee-gold-instant-coffee u:
tata-coffee-grand-chicory u: u:tata-coffee-grand-instant-coffee u:tea-tata-coffee-grand u:tata-coffee-grand-premium
tata-coffee-quick-filter u:
tata-sampann-arabian-dates u:
tata-sampann-black-pepper u:
tata-sampann-california-almonds u: u:tata-sampann-almonds
tata-sampann-cashew-kaju u:
tata-sampann-chhole-masala u:
tata-sampann-chicken-masala u:
tata-sampann-dal-tadka-masala u:
tata-sampann-haldi-powder u: u:spice-tata-sampann-haldi
tata-sampann-hing u:
tata-sampann-jeera-whole u:
tata-sampann-kala-chana u:
tata-sampann-kitchen-king-masala u: u:tata-sampann-kitchen-king
tata-sampann-masoor-dal u:
tata-sampann-meat-masala u:
tata-sampann-moong-chilka u:
tata-sampann-paneer-masala u:
tata-sampann-raisins u:
tata-sampann-rajma u: u:tata-sampann-rajma-chitra
tata-sampann-red-chilli-powder u:
tata-sampann-saffron u:
tata-sampann-sambar-masala u:
tata-sampann-toor-dal-unpolished u:
tata-soulfull-masala-oats-and-millets u:
tata-soulfull-millet-muesli u:
tata-tea-agni-dust u: u:tata-tea-agni-strong-chai
tata-tea-chakra-gold-elaichi u:
tata-tea-chakra-gold-premium-leaf u:
tata-tea-elaichi-tea u:
tata-tea-gemini-dust u: u:tata-tea-gemini
tata-tea-gold-leaf u: tata-tea-gold-250g
tata-tea-premium-tea u: u:tata-tea-premium-desh-ki-chai tata-tea-premium-250g
tata-tea-premium-teaveda u:
tea-tata-premium-dust u:
tetley-green-tea-tulsi-bags u:
thums-up-off u:thums-up:2.25l u:thums-up:2l u:thums-up:1.25l u:thums-up:250ml u:thums-up:750ml u:thums-up:600ml thums-up-750ml
too-yumm-aloo-bhujia u:
too-yumm-bhujia u:
too-yumm-chips-kashmiri-chilli u:
too-yumm-multigrain-chips-dahi-papdi-cha u:too-yumm-multigrain-chips-dahi-papdi-chaat
vaseline-off u:vaseline:original-petroleum-jelly u:vaseline:original-jelly-50g u:vaseline:original-jelly-25g u:vaseline:original-jelly-85g vaseline-50g
veeba-american-mustard-sauce u: u:veeba-mustard-sauce
veeba-cheese-and-jalapeno-dip u:
veeba-chef-s-special-tomato-ketchup u: u:veeba-tomato-ketchup
veeba-classic-ranch u:
veeba-creamy-peanut-butter u:
veeba-eggless-mayonnaise u:
veeba-green-sauce u:
veeba-honey-mustard-dressing u:
veeba-mint-mayonnaise u:
veeba-pizza-topping-creamy-tomato u:
veeba-salsa u:
veeba-sandwich-spread u:
veeba-southwest-chipotle-dressing u:
veeba-sweet-onion-sauce u:
veeba-tandoori-mayonnaise u:
veeba-veg-mayonnaise-smart u: u:veeba-mayonnaise !eggless-250g !eggless-900g !tandoori-250g
wagh-bakri-assam-tea u:
wagh-bakri-darjeeling-tea u:
wagh-bakri-gold u:
wagh-bakri-masala-chai u:
wagh-bakri-masala-chai-tea-bags u: u:wagh-bakri-masala-tea u:wagh-bakri-masala-tea-bags
wagh-bakri-mili-tea u:
wagh-bakri-navchetan u:
wagh-bakri-premium-leaf u: wagh-bakri-250g
wagh-bakri-strong-dust-tea u:
weikfield-baking-soda u:
weikfield-brownie-mix u:
weikfield-cooker-cake u:
weikfield-custard-powder-vanilla u:
weikfield-falooda-mix-kesar-pista u:
weikfield-instant-pasta u:
weikfield-jelly-crystals-mix-strawberry u:
yoga-bar-dark-chocolate-cranberry-muesli u: u:yoga-bar-chocolate-cranberry-muesli u:yogabar-muesli-dark-chocolate-cranberry
yoga-bar-high-protein-muesli u: u:yoga-bar-23g-protein-muesli
yoga-bar-high-protein-oats-dark-chocolat u:yoga-bar-high-protein-oats-dark-chocolate u:yoga-bar-protein-oats-dark-chocolate
yoga-bar-peanut-butter-creamy u:
yoga-bar-plant-protein-unflavoured u:
yoga-bar-protein-wafer-dark-chocolate u:
yogabar-muesli-dark-chocolate u:
yogabar-muesli-no-sugar u: u:breakfast-yogabar-muesli !fruit-nut-400g !dark-chocolate-400g !almond-crunch-400g
yogabar-protein-bar u:
yogabar-protein-wafer-strawberry-pop u:
`
export const PACKS = new Map<string, string | null>()
for (const line of LIST.trim().split('\n')) {
  const [file, ...ids] = line.split(' ')
  let item = ''
  for (const id of ids) {
    if (id[0] === '!') { PACKS.set(`${item}:${id.slice(1)}`, null); continue }
    item = id === 'u:' ? id + file : id
    PACKS.set(item, file)
  }
}
/** the photo file for an item id, also for a size of an item (u:item:size) */
export const packOf = (id: string) => { const own = PACKS.get(id); return own !== undefined ? own : PACKS.get(id.split(':').slice(0, 2).join(':')) }
