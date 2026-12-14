/* Evenfold: world food library (v1.24).
   1) WORLD: about 640 dishes and grocery items with typical-recipe estimates (home and restaurant versions vary).
   2) USDA SR28: about 8,400 foods, per 100 g, public domain, loaded on demand from data/usda.json and cached offline.
   3) Open Food Facts: optional online search for packaged foods (only when the person taps the button). */
(function(){
const WORLD_RAW=`Chicken adobo (Filipino)|1|cup|380|30|5|26|Filipino ulam
Pork adobo (Filipino)|1|cup|520|30|5|42|Filipino ulam
Adobong pusit, squid adobo (Filipino)|1|cup|280|28|8|15|Filipino ulam
Adobong kangkong (Filipino)|1|cup|120|4|8|9|Filipino ulam
Sinigang na baboy, pork sour soup (Filipino)|1|bowl|300|22|12|18|Filipino ulam
Sinigang na hipon, shrimp sour soup (Filipino)|1|bowl|200|22|12|6|Filipino ulam
Sinigang na isda, fish sour soup (Filipino)|1|bowl|190|24|10|6|Filipino ulam
Sinigang na baka, beef sour soup (Filipino)|1|bowl|330|26|12|20|Filipino ulam
Kare-kare with bagoong (Filipino)|1|cup|450|25|12|34|Filipino ulam
Lechon kawali (Filipino)|100|g|500|20|0|46|Filipino ulam
Lechon, roast pig (Filipino)|100|g|450|22|0|40|Filipino ulam
Lechon manok, roast chicken (Filipino)|1|quarter chicken|400|38|1|27|Filipino ulam
Crispy pata (Filipino)|150|g|700|35|2|62|Filipino ulam
Bistek tagalog (Filipino)|1|cup|330|30|9|19|Filipino ulam
Pork menudo (Filipino)|1|cup|340|22|18|20|Filipino ulam
Chicken afritada (Filipino)|1|cup|320|26|16|17|Filipino ulam
Beef kaldereta (Filipino)|1|cup|420|30|14|27|Filipino ulam
Goat kaldereta (Filipino)|1|cup|380|30|12|23|Filipino ulam
Beef mechado (Filipino)|1|cup|400|30|12|26|Filipino ulam
Pochero (Filipino)|1|bowl|380|26|26|18|Filipino ulam
Chicken tinola (Filipino)|1|bowl|220|25|8|9|Filipino ulam
Beef nilaga (Filipino)|1|bowl|320|30|16|15|Filipino ulam
Pork nilaga (Filipino)|1|bowl|340|24|16|20|Filipino ulam
Bulalo, beef shank soup (Filipino)|1|bowl|450|35|14|28|Filipino ulam
Dinuguan, pork blood stew (Filipino)|1|cup|380|25|6|28|Filipino ulam
Pork sisig (Filipino)|1|cup|500|26|6|42|Filipino ulam
Bangus sisig (Filipino)|1|cup|340|28|5|23|Filipino ulam
Bicol express (Filipino)|1|cup|560|22|8|50|Filipino ulam
Laing (Filipino)|1|cup|300|7|14|25|Filipino ulam
Ginataang kalabasa at sitaw (Filipino)|1|cup|220|5|18|15|Filipino ulam
Ginataang manok, chicken in coconut milk (Filipino)|1|cup|400|28|8|29|Filipino ulam
Ginataang hipon, shrimp in coconut milk (Filipino)|1|cup|330|24|8|23|Filipino ulam
Pinakbet (Filipino)|1|cup|180|8|14|11|Filipino ulam
Chop suey, Filipino style|1|cup|160|10|12|8|Filipino ulam
Ginisang ampalaya with egg (Filipino)|1|cup|150|9|8|10|Filipino ulam
Tortang talong, eggplant omelet (Filipino)|1|piece|200|9|8|15|Filipino ulam
Tortang giniling (Filipino)|1|piece|240|14|6|18|Filipino ulam
Pork giniling (Filipino)|1|cup|350|22|14|23|Filipino ulam
Embutido (Filipino)|2|slices|270|14|10|19|Filipino ulam
Pork tocino (Filipino)|100|g|330|17|25|18|Filipino ulam
Chicken tocino (Filipino)|100|g|250|20|22|9|Filipino ulam
Longganisa, sweet (Filipino)|2|links|300|12|14|22|Filipino ulam
Longganisa, garlic (Filipino)|2|links|320|13|6|27|Filipino ulam
Beef tapa (Filipino)|100|g|280|26|8|16|Filipino ulam
Daing na bangus, fried milkfish (Filipino)|1|half fish|330|30|0|23|Filipino ulam
Fried tilapia (Filipino)|1|fish|280|30|2|17|Filipino ulam
Inihaw na liempo, grilled pork belly (Filipino)|150|g|600|25|3|54|Filipino ulam
Chicken inasal (Filipino)|1|leg quarter|420|40|4|27|Filipino ulam
Pork barbecue skewer (Filipino)|1|stick|160|10|8|10|Filipino ulam
Chicken barbecue skewer (Filipino)|1|stick|130|12|7|6|Filipino ulam
Kinilaw na isda (Filipino)|1|cup|180|28|6|4|Filipino ulam
Paksiw na isda (Filipino)|1|cup|220|28|4|9|Filipino ulam
Lechon paksiw (Filipino)|1|cup|480|22|14|38|Filipino ulam
Fish escabeche (Filipino)|1|cup|330|25|22|15|Filipino ulam
Rellenong bangus (Filipino)|1|slice|250|18|10|15|Filipino ulam
Humba (Filipino)|1|cup|520|26|16|40|Filipino ulam
Pata tim (Filipino)|1|cup|560|28|14|44|Filipino ulam
Bopis (Filipino)|1|cup|250|20|6|16|Filipino ulam
Igado (Filipino)|1|cup|330|26|6|22|Filipino ulam
Papaitan (Filipino)|1|bowl|250|26|6|13|Filipino ulam
Chicken curry, Filipino style|1|cup|380|26|14|24|Filipino ulam
Ginisang monggo, mung bean stew (Filipino)|1|cup|250|14|30|8|Filipino ulam
Ginisang sayote (Filipino)|1|cup|110|6|10|5|Filipino ulam
Ginisang upo (Filipino)|1|cup|100|5|9|5|Filipino ulam
Sarciadong isda (Filipino)|1|cup|240|24|8|12|Filipino ulam
Pork steak, Filipino style|1|cup|380|28|10|25|Filipino ulam
Tinolang tahong, mussel soup (Filipino)|1|bowl|180|20|10|6|Filipino ulam
Chicharon bulaklak (Filipino)|50|g|300|9|0|29|Filipino ulam
Ensaladang talong (Filipino)|1|cup|80|2|12|3|Filipino ulam
Atchara, pickled papaya (Filipino)|0.25|cup|40|0|10|0|Filipino ulam
Pancit canton (Filipino)|1|cup|320|12|42|12|Filipino ulam
Pancit bihon (Filipino)|1|cup|260|11|40|7|Filipino ulam
Pancit palabok (Filipino)|1|plate|450|18|58|16|Filipino ulam
Pancit malabon (Filipino)|1|plate|480|22|58|18|Filipino ulam
Pancit habhab (Filipino)|1|serving|300|10|44|9|Filipino ulam
Sotanghon soup (Filipino)|1|bowl|220|12|30|6|Filipino ulam
Lomi (Filipino)|1|bowl|420|20|50|15|Filipino ulam
La Paz batchoy (Filipino)|1|bowl|450|25|45|18|Filipino ulam
Mami noodle soup (Filipino)|1|bowl|350|20|45|10|Filipino ulam
Arroz caldo (Filipino)|1|bowl|300|15|40|9|Filipino ulam
Goto, tripe rice porridge (Filipino)|1|bowl|320|16|40|10|Filipino ulam
Lugaw, plain rice porridge (Filipino)|1|bowl|180|4|38|1|Filipino ulam
Champorado (Filipino)|1|bowl|320|6|58|7|Filipino ulam
Sopas, chicken macaroni soup (Filipino)|1|bowl|280|14|28|12|Filipino ulam
Misua soup with patola (Filipino)|1|bowl|150|7|22|4|Filipino ulam
Sinangag, garlic fried rice (Filipino)|1|cup|280|5|45|8|Filipino ulam
Arroz a la valenciana (Filipino)|1|cup|350|12|48|12|Filipino ulam
Filipino spaghetti, sweet style|1|plate|480|18|68|15|Filipino ulam
Lumpiang shanghai (Filipino)|1|piece|60|3|4|4|Filipino ulam
Lumpiang sariwa, fresh spring roll (Filipino)|1|roll|220|7|30|8|Filipino ulam
Lumpiang gulay, fried vegetable roll (Filipino)|1|roll|170|4|18|9|Filipino ulam
Lumpiang togue (Filipino)|1|roll|150|4|16|8|Filipino ulam
Fried chicken, Filipino style|1|piece|300|22|10|19|Filipino ulam
Tapsilog (Filipino)|1|plate|750|40|80|28|Filipino silog breakfasts
Tosilog (Filipino)|1|plate|800|32|95|30|Filipino silog breakfasts
Longsilog (Filipino)|1|plate|850|28|88|40|Filipino silog breakfasts
Bangsilog (Filipino)|1|plate|780|38|80|32|Filipino silog breakfasts
Hotsilog (Filipino)|1|plate|700|22|85|30|Filipino silog breakfasts
Cornsilog (Filipino)|1|plate|700|30|80|28|Filipino silog breakfasts
Spamsilog, luncheon meat (Filipino)|1|plate|820|26|85|42|Filipino silog breakfasts
Chicksilog (Filipino)|1|plate|800|40|85|32|Filipino silog breakfasts
Dangsilog, dried fish (Filipino)|1|plate|650|32|78|22|Filipino silog breakfasts
Fish balls with sauce (Filipino)|10|pieces|200|8|24|8|Filipino street food and snacks
Squid balls (Filipino)|10|pieces|220|7|26|9|Filipino street food and snacks
Kikiam (Filipino)|5|pieces|200|7|20|10|Filipino street food and snacks
Kwek-kwek, battered quail eggs (Filipino)|5|pieces|300|12|22|18|Filipino street food and snacks
Tokneneng, battered egg (Filipino)|1|piece|180|8|12|11|Filipino street food and snacks
Isaw, grilled chicken intestine (Filipino)|1|stick|70|6|2|4|Filipino street food and snacks
Betamax, grilled blood cubes (Filipino)|1|stick|50|6|2|2|Filipino street food and snacks
Adidas, grilled chicken feet (Filipino)|1|stick|90|8|3|5|Filipino street food and snacks
Helmet, grilled chicken head (Filipino)|1|stick|80|6|2|5|Filipino street food and snacks
Proben, fried chicken gizzard (Filipino)|1|stick|150|9|10|8|Filipino street food and snacks
Balut (Filipino)|1|egg|190|14|2|14|Filipino street food and snacks
Penoy (Filipino)|1|egg|160|12|1|11|Filipino street food and snacks
Banana cue (Filipino)|1|stick|250|1|50|6|Filipino street food and snacks
Camote cue (Filipino)|1|stick|240|1|48|6|Filipino street food and snacks
Turon (Filipino)|1|piece|220|2|40|7|Filipino street food and snacks
Maruya, banana fritter (Filipino)|1|piece|180|2|28|7|Filipino street food and snacks
Taho (Filipino)|1|cup|180|7|34|2|Filipino street food and snacks
Siomai, pork (Filipino)|4|pieces|200|10|14|12|Filipino street food and snacks
Siopao asado (Filipino)|1|bun|260|10|42|6|Filipino street food and snacks
Siopao bola-bola (Filipino)|1|bun|300|12|40|10|Filipino street food and snacks
Hopia mongo (Filipino)|1|piece|150|3|24|5|Filipino street food and snacks
Boiled corn on the cob (Filipino mais)|1|ear|100|3.5|22|1.5|Filipino street food and snacks
Binatog (Filipino)|1|cup|230|5|45|3|Filipino street food and snacks
Calamares (Filipino)|100|g|280|14|20|16|Filipino street food and snacks
Chicharon, pork rinds (Filipino)|30|g|160|18|0|9|Filipino street food and snacks
Chicharon bulaklak, small (Filipino)|25|g|150|4.5|0|14.5|Filipino street food and snacks
Dynamite lumpia (Filipino)|1|piece|100|3|6|7|Filipino street food and snacks
Okoy, shrimp fritter (Filipino)|1|piece|180|6|16|10|Filipino street food and snacks
Pandesal (Filipino)|1|roll|100|3|18|1.5|Filipino street food and snacks
Ube cheese pandesal (Filipino)|1|roll|160|5|24|5|Filipino street food and snacks
Ilocos empanada (Filipino)|1|piece|450|14|40|26|Filipino street food and snacks
Pork empanada, baked (Filipino)|1|piece|300|9|30|16|Filipino street food and snacks
Shawarma rice (Filipino street style)|1|serving|650|28|80|24|Filipino street food and snacks
Adobong mani, fried peanuts (Filipino)|30|g|175|7|6|14|Filipino street food and snacks
Cornick, fried corn snack (Filipino)|30|g|140|2|19|6|Filipino street food and snacks
Banana chips (Filipino)|30|g|150|1|17|10|Filipino street food and snacks
Dried mango (Filipino)|40|g|140|1|34|0|Filipino street food and snacks
Piaya (Filipino)|1|piece|140|2|26|3|Filipino street food and snacks
Otap (Filipino)|2|pieces|110|1|16|5|Filipino street food and snacks
Plain crackers, Filipino style|1|pack (25 g)|110|2|18|3|Filipino street food and snacks
Instant pancit canton noodles (Filipino)|1|pack|300|6|42|13|Filipino street food and snacks
Bibingka (Filipino)|1|piece|280|5|45|9|Filipino kakanin, bread and desserts
Puto (Filipino)|1|piece|80|1.5|16|1|Filipino kakanin, bread and desserts
Kutsinta (Filipino)|1|piece|70|0.5|16|0|Filipino kakanin, bread and desserts
Puto bumbong (Filipino)|1|serving|250|3|45|7|Filipino kakanin, bread and desserts
Sapin-sapin (Filipino)|1|slice|200|2|38|5|Filipino kakanin, bread and desserts
Biko (Filipino)|1|slice|250|2|45|7|Filipino kakanin, bread and desserts
Suman (Filipino)|1|piece|180|2|35|4|Filipino kakanin, bread and desserts
Palitaw (Filipino)|3|pieces|200|2|36|5|Filipino kakanin, bread and desserts
Cassava cake (Filipino)|1|slice|280|3|45|10|Filipino kakanin, bread and desserts
Leche flan (Filipino)|1|slice|220|6|32|7|Filipino kakanin, bread and desserts
Ube halaya (Filipino)|0.5|cup|260|2|45|8|Filipino kakanin, bread and desserts
Halo-halo (Filipino)|1|tall glass|450|7|80|12|Filipino kakanin, bread and desserts
Mais con yelo (Filipino)|1|glass|300|5|58|6|Filipino kakanin, bread and desserts
Buko pandan (Filipino)|1|cup|300|3|42|14|Filipino kakanin, bread and desserts
Maja blanca (Filipino)|1|slice|180|1|30|6|Filipino kakanin, bread and desserts
Turon with langka (Filipino)|1|piece|240|2|42|8|Filipino kakanin, bread and desserts
Polvoron (Filipino)|1|piece|80|1|10|4|Filipino kakanin, bread and desserts
Yema (Filipino)|1|piece|60|1|9|2|Filipino kakanin, bread and desserts
Pastillas de leche (Filipino)|1|piece|50|1|8|1.5|Filipino kakanin, bread and desserts
Ensaymada (Filipino)|1|piece|350|7|40|18|Filipino kakanin, bread and desserts
Spanish bread (Filipino)|1|piece|220|4|34|7|Filipino kakanin, bread and desserts
Pan de coco (Filipino)|1|piece|240|5|36|9|Filipino kakanin, bread and desserts
Monay (Filipino)|1|piece|200|5|36|4|Filipino kakanin, bread and desserts
Cheese bread (Filipino)|1|piece|180|5|28|5|Filipino kakanin, bread and desserts
Mamon (Filipino)|1|piece|180|4|26|7|Filipino kakanin, bread and desserts
Silvanas (Filipino)|1|piece|120|2|10|8|Filipino kakanin, bread and desserts
Brazo de mercedes (Filipino)|1|slice|200|4|30|7|Filipino kakanin, bread and desserts
Buko pie (Filipino)|1|slice|300|4|42|13|Filipino kakanin, bread and desserts
Sans rival (Filipino)|1|slice|330|5|28|23|Filipino kakanin, bread and desserts
Sago't gulaman (Filipino)|1|glass|200|0|50|0|Filipino kakanin, bread and desserts
Buko juice, fresh coconut water (Filipino)|1|cup|45|2|9|0.5|Filipino kakanin, bread and desserts
Calamansi juice, sweetened (Filipino)|1|glass|100|0|26|0|Filipino kakanin, bread and desserts
Frozen lasagna with meat sauce|1|tray (300 g)|360|20|38|14|Frozen meals and plates
Frozen macaroni and cheese|1|tray (280 g)|390|15|48|15|Frozen meals and plates
Frozen chicken alfredo|1|tray (300 g)|420|22|40|19|Frozen meals and plates
Frozen Swedish meatballs with noodles|1|tray (300 g)|440|22|42|20|Frozen meals and plates
Frozen Salisbury steak meal|1|tray (300 g)|380|18|32|20|Frozen meals and plates
Frozen turkey and stuffing meal|1|tray (300 g)|350|20|40|12|Frozen meals and plates
Frozen fried chicken meal|1|tray (300 g)|520|24|46|26|Frozen meals and plates
Frozen orange chicken with rice|1|tray (300 g)|480|18|72|13|Frozen meals and plates
Frozen teriyaki chicken bowl|1|bowl (300 g)|360|18|56|7|Frozen meals and plates
Frozen chicken fried rice|1|bag serving (250 g)|380|14|56|11|Frozen meals and plates
Frozen pad thai|1|tray (280 g)|430|14|62|14|Frozen meals and plates
Frozen beef and broccoli with rice|1|tray (300 g)|340|17|50|8|Frozen meals and plates
Frozen chicken tikka masala with rice|1|tray (300 g)|420|20|56|13|Frozen meals and plates
Frozen butter chicken with rice|1|tray (300 g)|450|19|55|17|Frozen meals and plates
Frozen burrito, bean and cheese|1|burrito|300|10|44|9|Frozen meals and plates
Frozen burrito, beef and bean|1|burrito|340|12|44|13|Frozen meals and plates
Frozen breakfast burrito|1|burrito|310|11|32|15|Frozen meals and plates
Frozen breakfast sandwich, sausage egg cheese|1|sandwich|390|15|28|24|Frozen meals and plates
Frozen waffles|2|waffles|190|4|30|6|Frozen meals and plates
Frozen pancakes|3|pancakes|240|6|42|5|Frozen meals and plates
Frozen pizza, cheese|1|slice (1/4 pizza)|330|14|36|14|Frozen meals and plates
Frozen pizza, pepperoni|1|slice (1/4 pizza)|360|15|35|17|Frozen meals and plates
Frozen pizza, thin crust supreme|1|slice (1/4 pizza)|300|12|28|15|Frozen meals and plates
Frozen pizza rolls|6|rolls|210|7|24|9|Frozen meals and plates
Frozen chicken nuggets|5|nuggets|230|12|14|14|Frozen meals and plates
Frozen chicken tenders, breaded|3|pieces|250|15|16|14|Frozen meals and plates
Frozen fish sticks|6|sticks|260|11|24|13|Frozen meals and plates
Frozen breaded fish fillets|2|fillets|300|14|26|16|Frozen meals and plates
Frozen french fries, oven baked|85|g|130|2|21|4.5|Frozen meals and plates
Frozen tater tots|85|g|160|2|20|8|Frozen meals and plates
Frozen hash brown patties|1|patty|140|1|16|8|Frozen meals and plates
Frozen potstickers, pork|6|pieces|280|11|34|11|Frozen meals and plates
Frozen pork dumplings, steamed|6|pieces|260|11|30|10|Frozen meals and plates
Frozen vegetable spring rolls|2|rolls|180|4|26|7|Frozen meals and plates
Frozen egg rolls, pork|1|roll|200|6|24|9|Frozen meals and plates
Frozen samosas, vegetable|2|pieces|260|5|32|12|Frozen meals and plates
Frozen pierogies, potato and cheese|3|pieces|210|6|35|5|Frozen meals and plates
Frozen ravioli, cheese|1|cup|300|13|42|9|Frozen meals and plates
Frozen meatballs, beef|6|meatballs|260|14|6|20|Frozen meals and plates
Frozen veggie burger patty|1|patty|130|12|8|6|Frozen meals and plates
Frozen plant-based burger patty|1|patty|250|20|5|17|Frozen meals and plates
Frozen beef burger patty|1|patty (113 g)|290|19|0|23|Frozen meals and plates
Frozen pot pie, chicken|1|pie|680|20|60|39|Frozen meals and plates
Frozen shepherd's pie|1|tray (300 g)|330|16|30|16|Frozen meals and plates
Frozen enchiladas, chicken|1|tray (280 g)|380|17|42|15|Frozen meals and plates
Frozen chimichanga|1|piece|370|11|44|16|Frozen meals and plates
Frozen taquitos, chicken|3|taquitos|270|10|30|12|Frozen meals and plates
Frozen quesadilla, chicken|1|piece|330|16|30|16|Frozen meals and plates
Frozen corn dog|1|corn dog|220|6|25|10|Frozen meals and plates
Frozen mozzarella sticks|3|sticks|250|10|22|13|Frozen meals and plates
Frozen jalapeno poppers|3|pieces|230|5|22|14|Frozen meals and plates
Frozen chicken wings, buffalo|4|wings|300|22|2|23|Frozen meals and plates
Frozen lean chicken and vegetables meal|1|tray (250 g)|260|20|30|6|Frozen meals and plates
Frozen lean pasta primavera|1|tray (270 g)|260|10|42|6|Frozen meals and plates
Frozen high protein bowl, chicken|1|bowl (300 g)|380|30|36|12|Frozen meals and plates
Frozen sushi rolls, California|8|pieces|280|6|50|6|Frozen meals and plates
Frozen gyoza, chicken|6|pieces|240|10|30|9|Frozen meals and plates
Frozen paratha|1|piece|260|4|30|14|Frozen meals and plates
Frozen naan|1|piece|260|8|45|5|Frozen meals and plates
Frozen garlic bread|1|slice|170|4|19|9|Frozen meals and plates
Frozen soft pretzel|1|pretzel|190|5|38|2|Frozen meals and plates
Frozen fruit bar|1|bar|80|0|20|0|Frozen meals and plates
Ice cream, vanilla|0.5|cup|140|2.5|16|7|Frozen meals and plates
Ice cream, chocolate|0.5|cup|145|2.5|19|7|Frozen meals and plates
Ice cream sandwich|1|sandwich|180|3|29|6|Frozen meals and plates
Frozen yogurt|0.5|cup|110|3|19|3|Frozen meals and plates
Frozen mixed vegetables|1|cup|80|4|16|0.5|Frozen meals and plates
Frozen stir-fry vegetables|1|cup|50|2|9|0|Frozen meals and plates
Frozen mixed berries|1|cup|70|1|17|0.5|Frozen meals and plates
Frozen edamame, shelled|0.5|cup|100|9|8|4|Frozen meals and plates
Instant ramen noodles|1|pack|380|8|52|15|Grocery and pantry staples
Cup noodles|1|cup|290|6|38|12|Grocery and pantry staples
Boxed macaroni and cheese, prepared|1|cup|350|10|47|13|Grocery and pantry staples
Canned chicken noodle soup|1|cup|80|5|10|2.5|Grocery and pantry staples
Canned tomato soup|1|cup|120|2|24|2|Grocery and pantry staples
Canned chili with beans|1|cup|280|16|28|12|Grocery and pantry staples
Canned baked beans|0.5|cup|140|6|28|0.5|Grocery and pantry staples
Canned black beans, drained|0.5|cup|110|7|20|0.5|Grocery and pantry staples
Canned chickpeas, drained|0.5|cup|120|6|20|2|Grocery and pantry staples
Canned corn|0.5|cup|70|2|15|1|Grocery and pantry staples
Canned tuna in oil, drained|85|g|170|25|0|7|Grocery and pantry staples
Canned salmon|85|g|120|17|0|5|Grocery and pantry staples
Canned sardines in oil|1|can (90 g)|190|22|0|11|Grocery and pantry staples
Canned corned beef|85|g|210|23|0|13|Grocery and pantry staples
Luncheon meat, canned pork|56|g|180|7|1|16|Grocery and pantry staples
Vienna sausage, canned|3|sausages|120|5|1|10|Grocery and pantry staples
Hot dog, beef|1|frank|150|5|2|13|Grocery and pantry staples
Deli ham|56|g|60|10|2|1.5|Grocery and pantry staples
Deli roast beef|56|g|70|12|1|2|Grocery and pantry staples
Salami|28|g|110|6|1|9|Grocery and pantry staples
Pepperoni|28|g|140|6|0|13|Grocery and pantry staples
Rotisserie chicken, meat with skin|100|g|220|26|0|12|Grocery and pantry staples
Bagel, plain|1|bagel|270|10|53|1.5|Grocery and pantry staples
English muffin|1|muffin|130|5|26|1|Grocery and pantry staples
Flour tortilla, medium|1|tortilla|140|4|24|3.5|Grocery and pantry staples
Corn tortilla|1|tortilla|55|1.5|11|0.7|Grocery and pantry staples
Whole wheat bread|1|slice|80|4|14|1|Grocery and pantry staples
White bread|1|slice|75|2.5|14|1|Grocery and pantry staples
Sourdough bread|1|slice|95|4|18|0.6|Grocery and pantry staples
Pita bread|1|pita|165|5|33|0.7|Grocery and pantry staples
Croissant|1|croissant|230|5|26|12|Grocery and pantry staples
Granola|0.5|cup|300|7|40|13|Grocery and pantry staples
Breakfast cereal, corn flakes|1|cup|100|2|24|0|Grocery and pantry staples
Breakfast cereal, frosted|1|cup|150|1.5|36|0.5|Grocery and pantry staples
Instant oatmeal packet, flavored|1|packet|160|4|32|2|Grocery and pantry staples
Protein bar|1|bar (60 g)|210|20|22|7|Grocery and pantry staples
Granola bar|1|bar|120|2|19|4|Grocery and pantry staples
Rice cake|1|cake|35|0.7|7.3|0.3|Grocery and pantry staples
Potato chips|28|g|150|2|15|10|Grocery and pantry staples
Tortilla chips|28|g|140|2|18|7|Grocery and pantry staples
Popcorn, microwave butter|3|cups popped|170|2|17|11|Grocery and pantry staples
Pretzels|28|g|110|3|23|1|Grocery and pantry staples
Cheese crackers|28|g|140|3|17|7|Grocery and pantry staples
Salsa|2|tbsp|10|0.5|2|0|Grocery and pantry staples
Hummus|2|tbsp|70|2|4|5|Grocery and pantry staples
Ketchup|1|tbsp|20|0|5|0|Grocery and pantry staples
Mayonnaise|1|tbsp|95|0|0|10|Grocery and pantry staples
Soy sauce|1|tbsp|10|1|1|0|Grocery and pantry staples
Banana ketchup|1|tbsp|25|0|6|0|Grocery and pantry staples
Sweet chili sauce|1|tbsp|40|0|10|0|Grocery and pantry staples
Ranch dressing|2|tbsp|130|0.5|2|13|Grocery and pantry staples
Chocolate bar, milk|1|bar (43 g)|220|3|26|13|Grocery and pantry staples
Candy, gummy|30|g|100|2|23|0|Grocery and pantry staples
Soda, cola|1|can (355 ml)|140|0|39|0|Grocery and pantry staples
Energy drink|1|can (250 ml)|110|0|28|0|Grocery and pantry staples
Sports drink|500|ml|130|0|34|0|Grocery and pantry staples
Iced coffee, bottled, sweetened|1|bottle (400 ml)|200|6|34|4|Grocery and pantry staples
Bubble tea, milk tea with pearls|1|cup (500 ml)|350|3|65|9|Grocery and pantry staples
Beef taco, hard shell|1|taco|170|8|13|10|Mexican and Latin American
Chicken taco, soft corn|1|taco|160|11|15|6|Mexican and Latin American
Al pastor taco|1|taco|180|10|16|8|Mexican and Latin American
Carnitas taco|1|taco|190|11|15|10|Mexican and Latin American
Fish taco|1|taco|200|10|19|9|Mexican and Latin American
Birria taco with consome|1|taco|250|14|15|15|Mexican and Latin American
Chicken burrito|1|burrito|650|35|75|22|Mexican and Latin American
Bean and cheese burrito|1|burrito|500|18|65|18|Mexican and Latin American
Burrito bowl, chicken|1|bowl|650|40|70|22|Mexican and Latin American
Chicken quesadilla|1|quesadilla|520|30|38|28|Mexican and Latin American
Cheese quesadilla|1|quesadilla|450|18|36|26|Mexican and Latin American
Chicken enchiladas|2|enchiladas|520|30|40|26|Mexican and Latin American
Tamale, pork|1|tamale|285|11|26|15|Mexican and Latin American
Chiles rellenos|1|pepper|320|12|15|24|Mexican and Latin American
Pozole rojo|1|bowl|350|25|30|14|Mexican and Latin American
Menudo, Mexican tripe soup|1|bowl|300|25|20|12|Mexican and Latin American
Tortilla soup|1|bowl|250|14|24|11|Mexican and Latin American
Chilaquiles rojos|1|plate|520|18|50|28|Mexican and Latin American
Huevos rancheros|1|plate|450|20|35|25|Mexican and Latin American
Elote, Mexican street corn|1|ear|250|6|28|14|Mexican and Latin American
Nachos with cheese|1|plate|570|15|56|32|Mexican and Latin American
Guacamole|0.25|cup|90|1|5|8|Mexican and Latin American
Refried beans|0.5|cup|120|7|18|2.5|Mexican and Latin American
Mexican rice|1|cup|240|4|42|6|Mexican and Latin American
Churros|2|churros|240|3|28|13|Mexican and Latin American
Tres leches cake|1|slice|380|8|52|16|Mexican and Latin American
Arepa with cheese|1|arepa|330|10|40|14|Mexican and Latin American
Empanada, beef (Latin)|1|empanada|300|11|25|17|Mexican and Latin American
Pupusa, cheese and bean|1|pupusa|300|11|36|12|Mexican and Latin American
Feijoada|1|cup|400|28|22|22|Mexican and Latin American
Pao de queijo|3|pieces|200|5|22|10|Mexican and Latin American
Picanha, grilled|150|g|420|38|0|29|Mexican and Latin American
Lomo saltado|1|plate|650|35|60|28|Mexican and Latin American
Ceviche|1|cup|180|26|10|3|Mexican and Latin American
Arroz con pollo|1|cup|380|24|40|13|Mexican and Latin American
Ropa vieja|1|cup|320|30|10|17|Mexican and Latin American
Cuban sandwich|1|sandwich|650|38|48|33|Mexican and Latin American
Plantains, fried sweet (maduros)|1|cup|360|2|58|14|Mexican and Latin American
Tostones|5|pieces|270|1.5|36|14|Mexican and Latin American
Gallo pinto|1|cup|300|11|50|6|Mexican and Latin American
Dulce de leche|1|tbsp|60|1.5|11|1.5|Mexican and Latin American
Alfajor|1|cookie|200|3|28|9|Mexican and Latin American
Fried rice, chicken|1|cup|340|14|45|11|Chinese
Fried rice, Yangzhou|1|cup|330|12|45|11|Chinese
Chow mein, chicken|1|cup|340|18|35|14|Chinese
Lo mein, vegetable|1|cup|300|10|45|9|Chinese
Kung pao chicken|1|cup|430|28|16|28|Chinese
General Tso's chicken|1|cup|520|24|48|26|Chinese
Orange chicken|1|cup|490|22|50|23|Chinese
Sweet and sour pork|1|cup|480|18|52|22|Chinese
Beef and broccoli|1|cup|330|26|14|19|Chinese
Mapo tofu|1|cup|300|16|10|22|Chinese
Twice cooked pork|1|cup|480|20|10|40|Chinese
Char siu, barbecue pork|100|g|330|25|16|18|Chinese
Peking duck with pancakes|1|serving|450|25|30|26|Chinese
Hot and sour soup|1|bowl|130|8|12|5|Chinese
Wonton soup|1|bowl|220|13|25|7|Chinese
Egg drop soup|1|bowl|90|5|9|3.5|Chinese
Xiaolongbao, soup dumplings|6|pieces|330|16|33|15|Chinese
Har gow, shrimp dumplings|4|pieces|170|8|24|4|Chinese
Siu mai, pork and shrimp|4|pieces|220|12|14|13|Chinese
Char siu bao|1|bun|260|8|40|7|Chinese
Spring rolls, fried|2|rolls|200|4|22|11|Chinese
Congee with pork and egg|1|bowl|280|14|36|9|Chinese
Dan dan noodles|1|bowl|600|22|65|28|Chinese
Beef noodle soup (Taiwanese)|1|bowl|550|35|60|17|Chinese
Scallion pancake|1|pancake|300|5|35|15|Chinese
Egg tart|1|tart|200|3|22|11|Chinese
Mooncake, lotus seed|1|piece|430|7|60|18|Chinese
Hotpot, mixed meat and vegetables|1|bowl|450|35|18|26|Chinese
Chicken and rice, Hainanese|1|plate|600|35|70|19|Chinese
Sushi, salmon nigiri|2|pieces|120|6|18|2.5|Japanese and Korean
Sushi, tuna nigiri|2|pieces|110|8|18|0.5|Japanese and Korean
California roll|8|pieces|260|6|38|7|Japanese and Korean
Spicy tuna roll|8|pieces|330|14|40|12|Japanese and Korean
Salmon sashimi|100|g|180|20|0|11|Japanese and Korean
Chicken teriyaki with rice|1|plate|600|35|80|14|Japanese and Korean
Chicken katsu with rice|1|plate|750|35|85|28|Japanese and Korean
Katsu curry|1|plate|850|30|100|35|Japanese and Korean
Tonkotsu ramen|1|bowl|800|30|75|40|Japanese and Korean
Shoyu ramen|1|bowl|500|25|65|14|Japanese and Korean
Miso soup|1|bowl|60|4|6|2|Japanese and Korean
Udon noodle soup|1|bowl|400|14|70|6|Japanese and Korean
Yakisoba|1|plate|500|16|65|18|Japanese and Korean
Gyudon, beef rice bowl|1|bowl|700|25|90|24|Japanese and Korean
Oyakodon|1|bowl|650|32|85|16|Japanese and Korean
Onigiri, salmon|1|piece|200|6|38|2|Japanese and Korean
Takoyaki|6|pieces|300|10|34|14|Japanese and Korean
Okonomiyaki|1|piece|550|20|50|30|Japanese and Korean
Tempura, shrimp|4|pieces|300|12|20|19|Japanese and Korean
Edamame, salted|1|cup|190|17|14|8|Japanese and Korean
Mochi|1|piece|100|1.5|22|0.5|Japanese and Korean
Bibimbap|1|bowl|600|25|85|17|Japanese and Korean
Bulgogi|1|cup|350|28|14|20|Japanese and Korean
Korean fried chicken|5|pieces|550|30|30|34|Japanese and Korean
Kimchi jjigae|1|bowl|300|18|14|19|Japanese and Korean
Sundubu jjigae|1|bowl|320|20|12|21|Japanese and Korean
Japchae|1|cup|320|8|50|10|Japanese and Korean
Tteokbokki|1|cup|380|8|78|4|Japanese and Korean
Kimbap|8|pieces|330|10|55|7|Japanese and Korean
Kimchi|0.5|cup|15|1|3|0|Japanese and Korean
Samgyeopsal, grilled pork belly|150|g|750|20|0|73|Japanese and Korean
Galbi, grilled short ribs|150|g|500|30|10|38|Japanese and Korean
Jajangmyeon|1|bowl|700|20|110|20|Japanese and Korean
Naengmyeon|1|bowl|500|18|90|6|Japanese and Korean
Hotteok|1|piece|230|4|38|7|Japanese and Korean
Pad thai, chicken|1|plate|650|30|80|24|Southeast Asian
Pad see ew|1|plate|650|25|85|23|Southeast Asian
Pad kra pao with rice and egg|1|plate|650|32|70|26|Southeast Asian
Green curry, chicken|1|cup|400|24|12|29|Southeast Asian
Red curry, chicken|1|cup|380|24|12|27|Southeast Asian
Massaman curry, beef|1|cup|480|28|24|31|Southeast Asian
Panang curry|1|cup|420|26|12|30|Southeast Asian
Tom yum goong|1|bowl|150|16|10|5|Southeast Asian
Tom kha gai|1|bowl|330|18|12|24|Southeast Asian
Som tam, papaya salad|1|plate|120|3|25|2|Southeast Asian
Larb gai|1|cup|250|26|8|13|Southeast Asian
Mango sticky rice|1|serving|450|5|80|14|Southeast Asian
Khao man gai|1|plate|600|35|70|19|Southeast Asian
Pho bo, beef pho|1|bowl|450|30|55|10|Southeast Asian
Pho ga, chicken pho|1|bowl|400|30|55|6|Southeast Asian
Banh mi, pork|1|sandwich|550|25|65|20|Southeast Asian
Bun cha|1|bowl|550|30|60|20|Southeast Asian
Bun bo Hue|1|bowl|550|35|60|17|Southeast Asian
Vietnamese spring rolls, fresh|2|rolls|180|9|28|3|Southeast Asian
Com tam, broken rice with pork chop|1|plate|700|35|85|22|Southeast Asian
Nasi goreng|1|plate|600|20|75|24|Southeast Asian
Nasi lemak|1|plate|650|22|70|32|Southeast Asian
Mee goreng|1|plate|600|18|75|25|Southeast Asian
Chicken satay with peanut sauce|4|skewers|400|30|12|26|Southeast Asian
Beef rendang|1|cup|450|35|8|31|Southeast Asian
Laksa|1|bowl|600|25|50|33|Southeast Asian
Char kway teow|1|plate|750|23|80|38|Southeast Asian
Roti canai with curry|1|piece|400|8|40|23|Southeast Asian
Hainanese chicken rice|1|plate|600|35|70|19|Southeast Asian
Gado-gado|1|plate|420|16|30|27|Southeast Asian
Bak kut teh|1|bowl|400|30|6|28|Southeast Asian
Kaya toast|2|slices|300|6|40|13|Southeast Asian
Butter chicken|1|cup|490|30|14|35|South Asian
Chicken tikka masala|1|cup|440|30|14|30|South Asian
Chicken korma|1|cup|500|28|16|36|South Asian
Chicken biryani|1|plate|650|30|80|22|South Asian
Lamb rogan josh|1|cup|440|30|12|30|South Asian
Palak paneer|1|cup|360|16|12|27|South Asian
Paneer tikka masala|1|cup|480|20|16|37|South Asian
Chana masala|1|cup|280|12|40|9|South Asian
Dal tadka|1|cup|230|12|32|6|South Asian
Dal makhani|1|cup|330|13|35|16|South Asian
Rajma|1|cup|260|13|38|6|South Asian
Aloo gobi|1|cup|200|5|24|10|South Asian
Baingan bharta|1|cup|180|4|18|11|South Asian
Vindaloo, pork|1|cup|450|30|10|32|South Asian
Tandoori chicken|1|leg quarter|300|38|5|14|South Asian
Samosa, potato|1|samosa|260|4|30|14|South Asian
Pakora, vegetable|4|pieces|240|6|24|14|South Asian
Naan, plain|1|naan|260|9|45|5|South Asian
Garlic naan|1|naan|300|9|47|9|South Asian
Roti, chapati|1|roti|110|3|18|3|South Asian
Paratha|1|paratha|260|5|32|13|South Asian
Masala dosa|1|dosa|400|8|58|15|South Asian
Idli with sambar|2|idli|210|8|40|2|South Asian
Uttapam|1|uttapam|300|8|46|9|South Asian
Pav bhaji|1|plate|500|11|65|22|South Asian
Vada pav|1|piece|300|6|42|12|South Asian
Pani puri|6|pieces|220|4|34|8|South Asian
Chole bhature|1|plate|650|17|80|30|South Asian
Jeera rice|1|cup|260|5|45|7|South Asian
Raita|0.5|cup|70|4|6|3.5|South Asian
Gulab jamun|2|pieces|300|4|45|12|South Asian
Jalebi|50|g|200|1|32|8|South Asian
Mango lassi|1|glass|250|7|45|5|South Asian
Masala chai with milk and sugar|1|cup|120|4|18|4|South Asian
Kheer, rice pudding|1|cup|300|8|48|9|South Asian
Nihari|1|cup|450|30|10|32|South Asian
Chicken karahi|1|cup|420|32|8|29|South Asian
Haleem|1|cup|380|25|30|17|South Asian
Momo, chicken|6|pieces|300|15|35|11|South Asian
Kottu roti|1|plate|700|25|80|30|South Asian
Hoppers with egg|1|hopper|200|7|28|7|South Asian
Chicken shawarma wrap|1|wrap|600|35|50|28|Middle Eastern and North African
Beef shawarma plate|1|plate|750|40|70|33|Middle Eastern and North African
Falafel|4|pieces|240|9|22|13|Middle Eastern and North African
Falafel wrap|1|wrap|550|16|70|23|Middle Eastern and North African
Hummus with tahini|0.5|cup|210|6|14|15|Middle Eastern and North African
Baba ganoush|0.5|cup|120|2|10|9|Middle Eastern and North African
Tabbouleh|1|cup|170|3|17|11|Middle Eastern and North African
Fattoush|1|cup|150|2|14|10|Middle Eastern and North African
Chicken kebab, shish tawook|2|skewers|330|45|4|15|Middle Eastern and North African
Lamb kofta|3|pieces|380|24|4|30|Middle Eastern and North African
Doner kebab sandwich|1|sandwich|650|30|60|32|Middle Eastern and North African
Lahmacun|1|piece|300|14|38|10|Middle Eastern and North African
Manakish, za'atar|1|piece|380|8|45|19|Middle Eastern and North African
Mansaf|1|plate|800|45|75|35|Middle Eastern and North African
Kabsa, chicken|1|plate|700|40|80|23|Middle Eastern and North African
Koshari|1|plate|650|20|120|10|Middle Eastern and North African
Shakshuka|1|serving (2 eggs)|300|15|14|21|Middle Eastern and North African
Ful medames|1|cup|260|14|33|9|Middle Eastern and North African
Chicken tagine|1|cup|400|30|20|22|Middle Eastern and North African
Couscous, cooked|1|cup|175|6|36|0.3|Middle Eastern and North African
Lamb couscous|1|plate|650|35|70|25|Middle Eastern and North African
Dolma, stuffed grape leaves|4|pieces|160|3|20|8|Middle Eastern and North African
Baklava|1|piece|230|3|25|14|Middle Eastern and North African
Kunafa|1|piece|400|8|45|21|Middle Eastern and North African
Turkish delight|2|pieces|110|0|27|0|Middle Eastern and North African
Persian kebab koobideh|1|skewer|300|20|2|23|Middle Eastern and North African
Tahdig|1|cup|350|5|50|14|Middle Eastern and North African
Ghormeh sabzi|1|cup|330|22|20|18|Middle Eastern and North African
Fesenjan|1|cup|450|25|25|29|Middle Eastern and North African
Dates, Medjool|2|dates|130|1|36|0|Middle Eastern and North African
Spaghetti bolognese|1|plate|650|30|80|22|European
Spaghetti carbonara|1|plate|700|28|75|32|European
Fettuccine alfredo|1|plate|900|25|85|50|European
Penne arrabbiata|1|plate|500|14|85|11|European
Lasagna, beef|1|piece|450|25|35|23|European
Risotto, mushroom|1|cup|400|10|55|15|European
Margherita pizza|1|slice|250|11|30|9|European
Pepperoni pizza|1|slice|300|13|34|12|European
Gnocchi with tomato sauce|1|plate|450|11|85|7|European
Chicken parmesan|1|piece|550|42|25|31|European
Minestrone soup|1|bowl|180|8|28|4|European
Tiramisu|1|slice|420|7|40|26|European
Gelato|0.5|cup|180|3|25|8|European
Paella, seafood|1|plate|550|30|65|18|European
Spanish omelette, tortilla espanola|1|slice|260|9|18|17|European
Patatas bravas|1|plate|350|4|38|21|European
Gazpacho|1|bowl|120|2|12|7|European
Croquetas, ham|3|pieces|240|7|20|14|European
Churros with chocolate|1|serving|450|6|55|23|European
Croque monsieur|1|sandwich|500|26|30|30|European
Quiche lorraine|1|slice|450|14|20|35|European
Beef bourguignon|1|cup|420|35|10|24|European
Coq au vin|1|cup|400|35|8|22|European
Ratatouille|1|cup|150|3|16|9|European
French onion soup|1|bowl|400|16|35|21|European
Crepe with nutella|1|crepe|350|7|45|16|European
Pain au chocolat|1|piece|300|5|32|17|European
Macarons|2|pieces|160|2|22|7|European
Fish and chips|1|plate|900|35|85|47|European
Full English breakfast|1|plate|900|45|50|58|European
Shepherd's pie|1|cup|400|22|30|21|European
Bangers and mash|1|plate|700|25|55|42|European
Sunday roast beef with potatoes|1|plate|700|45|50|34|European
Cornish pasty|1|pasty|600|16|55|35|European
Scone with jam and cream|1|scone|400|6|50|20|European
Bratwurst in bun|1|sandwich|450|18|30|28|European
Schnitzel, pork|1|piece|500|30|25|31|European
Currywurst with fries|1|plate|800|25|70|46|European
Pretzel, soft|1|pretzel|380|10|78|3|European
Goulash|1|bowl|400|30|25|20|European
Pierogi, potato and cheese|6|pieces|420|12|65|12|European
Borscht|1|bowl|170|6|22|7|European
Beef stroganoff|1|cup|450|30|20|28|European
Pelmeni|15|pieces|400|18|40|18|European
Moussaka|1|piece|500|25|25|33|European
Gyro, pork in pita|1|gyro|600|30|50|31|European
Souvlaki, chicken skewer|2|skewers|300|40|4|14|European
Spanakopita|1|piece|300|8|22|20|European
Greek salad|1|bowl|250|7|12|20|European
Swedish meatballs with gravy|1|cup|450|25|15|32|European
Smorrebrod, open sandwich|1|piece|300|14|25|16|European
Cinnamon bun|1|bun|400|6|55|17|European
Poutine|1|plate|740|25|75|40|European
Butter tart|1|tart|300|3|40|15|European
Nanaimo bar|1|bar|300|3|35|17|European
Jollof rice|1|cup|300|6|50|9|African
Jollof rice with chicken|1|plate|650|35|70|24|African
Egusi soup|1|cup|450|20|10|37|African
Fufu|1|cup|330|3|80|0.5|African
Pounded yam|1|cup|330|4|78|0.5|African
Suya, beef|100|g|280|30|6|15|African
Puff-puff|4|pieces|300|5|40|13|African
Moi moi|1|piece|200|11|20|8|African
Doro wat with egg|1|cup|380|30|12|23|African
Injera|1|large piece|200|7|40|1|African
Misir wat, red lentil|1|cup|260|14|36|7|African
Tibs, beef|1|cup|400|35|8|25|African
Bobotie|1|piece|450|25|20|30|African
Bunny chow|1|quarter loaf|700|25|90|25|African
Boerewors|100|g|330|15|3|29|African
Pap, maize porridge|1|cup|200|4|44|1|African
Chakalaka|0.5|cup|100|3|14|4|African
Ugali|1|cup|200|4|44|1|African
Nyama choma|150|g|400|40|0|26|African
Sukuma wiki|1|cup|100|3|8|7|African
Chapati, East African|1|piece|250|5|35|10|African
Mandazi|1|piece|200|3|25|10|African
Peri peri chicken|1|quarter chicken|400|40|4|25|African
Thieboudienne|1|plate|650|30|80|22|African
Chicken yassa|1|cup|400|30|18|23|African
Shakshuka, Tunisian|1|serving|300|15|14|21|African
Cheeseburger|1|burger|550|30|40|30|North American favorites
Double cheeseburger|1|burger|800|45|42|50|North American favorites
Chicken sandwich, fried|1|sandwich|600|30|50|30|North American favorites
Grilled chicken sandwich|1|sandwich|450|35|42|15|North American favorites
Hot dog in bun|1|hot dog|300|11|24|18|North American favorites
BLT sandwich|1|sandwich|450|15|30|30|North American favorites
Grilled cheese sandwich|1|sandwich|400|15|30|25|North American favorites
Turkey club sandwich|1|sandwich|550|35|40|27|North American favorites
Philly cheesesteak|1|sandwich|700|40|55|35|North American favorites
Buffalo wings|6|wings|500|40|2|36|North American favorites
BBQ ribs, pork|0.5|rack|700|50|20|46|North American favorites
Pulled pork sandwich|1|sandwich|550|30|55|22|North American favorites
Brisket|150|g|450|40|0|32|North American favorites
Mac and cheese, homemade|1|cup|450|18|40|24|North American favorites
Clam chowder|1|bowl|350|12|25|22|North American favorites
Chicken pot pie|1|piece|550|20|45|32|North American favorites
Meatloaf|1|slice|350|22|12|23|North American favorites
Fried chicken|1|thigh|330|20|10|23|North American favorites
Biscuits and gravy|1|plate|600|14|50|38|North American favorites
Pancakes with syrup|3|pancakes|520|10|90|14|North American favorites
French toast|2|slices|400|14|50|16|North American favorites
Waffle with syrup|1|waffle|450|8|65|17|North American favorites
Eggs Benedict|1|plate (2 eggs)|700|30|40|46|North American favorites
Omelette, cheese|3|eggs|400|25|3|32|North American favorites
Breakfast burrito|1|burrito|600|28|50|32|North American favorites
Chicken Caesar salad|1|bowl|500|35|15|33|North American favorites
Cobb salad|1|bowl|600|40|12|44|North American favorites
Poke bowl, salmon|1|bowl|600|30|70|20|North American favorites
Acai bowl|1|bowl|450|6|80|13|North American favorites
Burrito, breakfast fast food style|1|burrito|350|14|30|19|North American favorites
Chili con carne|1|bowl|350|25|25|16|North American favorites
Jambalaya|1|cup|400|22|40|16|North American favorites
Gumbo|1|cup|350|20|20|21|North American favorites
Lobster roll|1|roll|550|25|40|31|North American favorites
Bagel with cream cheese|1|bagel|370|12|55|11|North American favorites
Donut, glazed|1|donut|260|3|31|14|North American favorites
Muffin, blueberry|1|muffin|420|6|60|18|North American favorites
Brownie|1|piece|230|3|30|12|North American favorites
Chocolate chip cookie|1|large cookie|220|2.5|30|11|North American favorites
Cheesecake|1|slice|400|7|32|28|North American favorites
Apple pie|1|slice|410|4|57|19|North American favorites
Cupcake, frosted|1|cupcake|300|3|45|13|North American favorites
Milkshake, vanilla|1|medium (16 oz)|600|14|85|23|North American favorites
Smoothie, fruit|1|medium (16 oz)|300|4|70|1|North American favorites
Latte with whole milk|1|medium (16 oz)|220|12|18|11|North American favorites
Cappuccino with 2% milk|1|medium|130|8|12|5|North American favorites
Hot chocolate|1|cup|220|8|30|8|North American favorites`;
let usdaState=0; // 0 not loaded, 1 loading, 2 loaded, 3 failed
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function addWorld(){WORLD_RAW.split('\n').forEach(l=>{const a=l.split('|');if(a.length<8)return;FOODS.push({n:a[0],a:+a[1],u:a[2],k:+a[3],p:+a[4],c:+a[5],f:+a[6],src:'est',g:a[7]})})}
function loadUSDA(){if(usdaState)return;usdaState=1;
 fetch('data/usda.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{const have=new Set(FOODS.map(f=>norm(f.n)));
  for(const x of d){if(have.has(norm(x[0])))continue;FOODS.push({n:x[0],a:100,u:'g',k:x[1],p:x[2],c:x[3],f:x[4],hh:x[5],src:'usda'})}
  usdaState=2;if($('fq')&&document.querySelector('#sheet.on')&&typeof fTab!=='undefined'&&(fTab==='all'||fTab==='fav'))foodResults()})
 .catch(()=>{usdaState=3})}
window.loadUSDA=loadUSDA;
function lc(f){return f._l||(f._l=norm(f.n))}
function rank(f,q,t0){const l=lc(f);let s=l.startsWith(q)?0:(new RegExp('(^|[\\s,(])'+t0.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(l)?1:2);
 s=s*10+(f.mine?0:f.src==='usda'?3:f.src==='est'?1:0);return s*1000+Math.min(999,l.length)}
function subline(f){const tag=f.src==='est'?' · '+(f.g&&/Filipino/.test(f.g)?'Filipino, ':'')+'typical recipe':f.src==='usda'?' · USDA':f.mine?' · mine':'';
 return `${esc(f.a)} ${esc(f.u)} · ${fmt(f.k)} kcal · P ${r1(f.p)}${tag}`}
function offButton(q){return q.length>=3?`<button class="btn sm block quiet offbtn" data-offq="${esc(q)}">${ic('search')} Search packaged foods online</button><p class="mute small offnote">Sends only your search words to Open Food Facts, a free public food database.</p>`:''}
function results(q0){const q=norm(q0).trim(),favs=ST().favs||[];const toks=q.split(/\s+/).filter(Boolean);
 const all=allFoods();const idx=new Map(all.map((f,i)=>[f,i]));
 let list=all.filter(f=>{if(fTab==='fav'&&!(favs.includes(f.n)||f.mine))return false;const l=lc(f);return toks.every(t=>l.includes(t))});
 const t0=toks[0]||'';list.sort((a,b)=>rank(a,q,t0)-rank(b,q,t0));const total=list.length;list=list.slice(0,80);
 const more=usdaState===1?`<p class="mute small" style="text-align:center">Loading more foods...</p>`:'';
 $('fRes').innerHTML=(list.map(f=>`<button class="fr" data-a="pickfood" data-i="${idx.get(f)}"><span><b>${esc(f.n)}</b><div class="sub">${subline(f)}</div></span><span class="${favs.includes(f.n)?'red':'mute'}">${favs.includes(f.n)?ic('star'):ic('chev')}</span></button>`).join('')||`<div class="empty">No match in the built-in list. Try fewer words, search packaged foods online, or create it below.</div>`)
  +(total>80?`<p class="mute small" style="text-align:center">${total} matches. Add a word to narrow it down.</p>`:'')+more+offButton(q0.trim())+`<div id="offRes"></div>`}
async function offSearch(q){const box=$('offRes');if(!box)return;box.innerHTML='<div class="empty">Searching...</div>';
 if(!navigator.onLine){box.innerHTML='<div class="empty">You are offline. Try again when you have a connection.</div>';return}
 try{const u='https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=24&fields=product_name,brands,nutriments,serving_quantity,serving_size&search_terms='+encodeURIComponent(q);
  const j=await (await fetch(u)).json();const L=(j.products||[]).map(p=>{const n=p.nutriments||{};const k=n['energy-kcal_100g']??(n.energy_100g?n.energy_100g/4.184:null);if(k==null||!p.product_name)return null;
   const sq=+p.serving_quantity||0;const a=sq>0&&sq<2000?Math.round(sq):100;const r=a/100;
   return {n:(p.product_name+(p.brands?' ('+String(p.brands).split(',')[0].trim()+')':'')).slice(0,90),a:1,u:a===100?'100 g':'serving ('+a+' g)',k:Math.round(k*r),p:+((n.proteins_100g||0)*r).toFixed(1),c:+((n.carbohydrates_100g||0)*r).toFixed(1),f:+((n.fat_100g||0)*r).toFixed(1),src:'off',hh:a!==100?[['100 g',100/a]]:null}}).filter(Boolean);
  window._offL=L;box.innerHTML=L.length?`<p class="mute small" style="margin:10px 0 4px">From Open Food Facts. Check the label when you can.</p>`+L.map((f,i)=>`<button class="fr" data-offi="${i}"><span><b>${esc(f.n)}</b><div class="sub">${esc(f.u)} · ${fmt(f.k)} kcal · P ${r1(f.p)}</div></span>${ic('chev')}</button>`).join(''):'<div class="empty">Nothing found online. Create it below.</div>'}
 catch(e){box.innerHTML='<div class="empty">Could not reach Open Food Facts. Try again later.</div>'}}
window.installFoods=function(){if(installFoods.done)return;installFoods.done=1;addWorld();
 ICP.search=ICP.search||'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>';
 if(typeof SRC!=='undefined'){SRC.usda=['USDA National Nutrient Database for Standard Reference, Release 28 (public domain)','https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/methods-and-application-of-food-composition-laboratory/mafcl-site-pages/sr11-sr28/']}
 const fr=window.foodResults;window.foodResults=function(){const q=($('fq')?.value||'');if((fTab==='all'&&q.trim())||(fTab==='fav'&&q.trim())){document.querySelectorAll('#fTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===fTab));return results(q)}return fr()};
 const fs=window.foodSheet;window.foodSheet=function(m){loadUSDA();return fs(m)};
 const fm=window.foodMeasures;window.foodMeasures=function(f){const M=fm(f);if(M)return M;if(f&&f.hh&&f.hh.length){if(f.src==='off')return null;return f.hh.map(([d,g])=>[d.replace(/^\.(\d)/,'0.$1').replace(/\s+/g,' ').slice(0,28)+' ('+Math.round(g)+' g)',Math.round(g)])}return null};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-offq],[data-offi]');if(!b)return;e.preventDefault();
  if(b.dataset.offq!=null){offSearch(b.dataset.offq);return}const f=(window._offL||[])[+b.dataset.offi];if(f){pickFood(f);const s=$('sheetBody');s&&s.scrollTo&&s.scrollTo({top:0,behavior:'smooth'})}});
 const ri=window.requestIdleCallback||(f=>setTimeout(f,1500));setTimeout(()=>ri(loadUSDA),4000)};
})();
