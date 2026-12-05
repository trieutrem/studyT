/* Englishverse v84 — kho từ vựng mở rộng: 14 vũ trụ chủ đề. Mỗi dòng: emoji|từ|IPA (Mỹ)|loại từ|nghĩa|ví dụ|dịch ví dụ|[đồng nghĩa;trái nghĩa] */
(function () {
  'use strict';
  const EV = window.EV; if (!EV) return;
  const U = (id, name, icon, color, room, spaceVi, raw) => ({ id, name, icon, color, room, spaceVi, raw });
  const DEF = [
    U('food', 'Ẩm thực', '🍜', '#ffb84d', 'restaurant', 'Nhà hàng', `🍕|pizza|ˈpiːtsə|n|bánh pizza|We share a large pizza.|Chúng tôi chia nhau một cái pizza lớn.
🍔|burger|ˈbɝːɡɚ|n|bánh kẹp thịt|He eats a burger for lunch.|Anh ấy ăn burger vào bữa trưa.
🥗|salad|ˈsæləd|n|món rau trộn|I order a fresh salad.|Tôi gọi một đĩa salad tươi.
🍝|pasta|ˈpɑːstə|n|mì Ý|Pasta is easy to cook.|Mì Ý rất dễ nấu.
🥩|steak|steɪk|n|bít tết|The steak is very tender.|Miếng bít tết rất mềm.
🍟|fries|fraɪz|n|khoai tây chiên|Can I have fries, please?|Cho tôi khoai tây chiên nhé?
🥪|sandwich|ˈsænwɪtʃ|n|bánh mì kẹp|She makes a ham sandwich.|Cô ấy làm bánh mì kẹp giăm bông.
🍰|cake|keɪk|n|bánh ngọt|Happy birthday! Here is your cake.|Chúc mừng sinh nhật! Bánh của bạn đây.
🍦|ice cream|ˈaɪs kriːm|n|kem|Kids love ice cream.|Trẻ em thích kem.
🍫|chocolate|ˈtʃɑːklət|n|sô cô la|This chocolate is sweet.|Sô cô la này ngọt.
🍪|cookie|ˈkʊki|n|bánh quy|He bakes cookies at home.|Anh ấy nướng bánh quy ở nhà.
🍯|honey|ˈhʌni|n|mật ong|Add honey to your tea.|Cho mật ong vào trà nhé.
🧀|cheese|tʃiːz|n|phô mai|I like cheese on pasta.|Tôi thích phô mai trên mì.
🥓|bacon|ˈbeɪkən|n|thịt xông khói|Bacon smells great.|Thịt xông khói thơm lắm.
🍤|shrimp|ʃrɪmp|n|tôm|We eat grilled shrimp.|Chúng tôi ăn tôm nướng.
🦀|crab|kræb|n|cua|The crab soup is hot.|Súp cua còn nóng.
🥔|potato|pəˈteɪtoʊ|n|khoai tây|Peel the potato first.|Hãy gọt khoai tây trước.
🥕|carrot|ˈkærət|n|cà rốt|Rabbits love carrots.|Thỏ thích cà rốt.
🍅|tomato|təˈmeɪtoʊ|n|cà chua|Slice the tomato, please.|Làm ơn cắt lát cà chua.
🧅|onion|ˈʌnjən|n|hành tây|Onions make me cry.|Hành tây làm tôi chảy nước mắt.
🌽|corn|kɔːrn|n|ngô, bắp|Corn is sweet in summer.|Bắp ngọt vào mùa hè.
🍌|banana|bəˈnænə|n|chuối|A banana is a quick snack.|Chuối là món ăn nhẹ nhanh gọn.
🍇|grape|ɡreɪp|n|nho|These grapes are sour.|Những quả nho này chua.
🍓|strawberry|ˈstrɔːberi|n|dâu tây|Strawberry jam is my favorite.|Mứt dâu là món tôi thích nhất.
🍉|watermelon|ˈwɔːtərmelən|n|dưa hấu|Watermelon is cool in summer.|Dưa hấu mát vào mùa hè.
🥭|mango|ˈmæŋɡoʊ|n|xoài|The mango is ripe.|Quả xoài chín rồi.
🍍|pineapple|ˈpaɪnæpəl|n|dứa, thơm|Pineapple juice is sweet.|Nước ép dứa ngọt.
🍋|lemon|ˈlemən|n|chanh vàng|Add a slice of lemon.|Cho thêm một lát chanh.
🥤|juice|dʒuːs|n|nước ép|I would like orange juice.|Tôi muốn nước cam ép.
🍺|beer|bɪr|n|bia|He does not drink beer.|Anh ấy không uống bia.
🍷|wine|waɪn|n|rượu vang|They order red wine.|Họ gọi rượu vang đỏ.
🥄|spoon|spuːn|n|cái thìa|Use a spoon for soup.|Dùng thìa để ăn súp.
🍴|fork|fɔːrk|n|cái nĩa|Put the fork on the left.|Đặt nĩa bên trái.
🔪|knife|naɪf|n|con dao|Be careful with the knife.|Cẩn thận với con dao.
🍽️|plate|pleɪt|n|cái đĩa|The plate is empty.|Cái đĩa trống không.
🥣|bowl|boʊl|n|cái bát|A bowl of soup, please.|Cho một bát súp nhé.
🧂|salt|sɔːlt|n|muối|Pass me the salt.|Đưa tôi lọ muối.
🌶️|spicy|ˈspaɪsi|adj|cay|This soup is too spicy.|Món súp này cay quá.;hot;mild
🧾|bill|bɪl|n|hóa đơn|Can we have the bill?|Cho chúng tôi xin hóa đơn?
🍳|breakfast|ˈbrekfəst|n|bữa sáng|Breakfast is at seven.|Bữa sáng lúc bảy giờ.
🍱|dinner|ˈdɪnɚ|n|bữa tối|We have dinner together.|Chúng tôi ăn tối cùng nhau.`),
    U('home', 'Nhà cửa', '🏠', '#ff8a3d', 'home', 'Phòng khách', `🛋️|sofa|ˈsoʊfə|n|ghế sofa|The cat sleeps on the sofa.|Con mèo ngủ trên ghế sofa.
🛏️|bed|bed|n|cái giường|My bed is very soft.|Giường của tôi rất êm.
🪑|chair|tʃer|n|cái ghế|Take a chair, please.|Mời bạn ngồi ghế.
🪟|window|ˈwɪndoʊ|n|cửa sổ|Open the window, please.|Làm ơn mở cửa sổ.
🚪|door|dɔːr|n|cửa ra vào|Close the door quietly.|Đóng cửa nhẹ nhàng.
🔑|key|kiː|n|chìa khóa|I lost my key.|Tôi làm mất chìa khóa.
💡|lamp|læmp|n|đèn bàn|Turn on the lamp.|Hãy bật đèn bàn.
📺|television|ˈtelɪvɪʒən|n|tivi|We watch television at night.|Buổi tối chúng tôi xem tivi.
🧊|refrigerator|rɪˈfrɪdʒəreɪtər|n|tủ lạnh|The milk is in the refrigerator.|Sữa ở trong tủ lạnh.
🚿|shower|ˈʃaʊɚ|n|vòi tắm|He takes a shower every morning.|Anh ấy tắm mỗi sáng.
🛁|bathtub|ˈbæθtʌb|n|bồn tắm|The bathtub is full of water.|Bồn tắm đầy nước.
🚽|toilet|ˈtɔɪlət|n|nhà vệ sinh|Where is the toilet?|Nhà vệ sinh ở đâu?
🪞|mirror|ˈmɪrɚ|n|cái gương|She looks in the mirror.|Cô ấy soi gương.
🧹|broom|bruːm|n|cái chổi|Use a broom to sweep.|Dùng chổi để quét nhà.
🧺|laundry|ˈlɔːndri|n|đồ giặt|I do the laundry on Sunday.|Tôi giặt đồ vào Chủ nhật.
🍳|kitchen|ˈkɪtʃɪn|n|nhà bếp|Mom is in the kitchen.|Mẹ đang ở trong bếp.
🛋️|living room|ˈlɪvɪŋ ruːm|n|phòng khách|The living room is bright.|Phòng khách rất sáng.
🛌|bedroom|ˈbedruːm|n|phòng ngủ|My bedroom is upstairs.|Phòng ngủ của tôi ở tầng trên.
🌳|garden|ˈɡɑːrdn|n|khu vườn|They grow flowers in the garden.|Họ trồng hoa trong vườn.
🏠|roof|ruːf|n|mái nhà|The roof is red.|Mái nhà màu đỏ.
🪜|stairs|sterz|n|cầu thang|Take the stairs to the second floor.|Đi cầu thang lên tầng hai.
🧱|wall|wɔːl|n|bức tường|A picture hangs on the wall.|Một bức tranh treo trên tường.
🧸|toy|tɔɪ|n|đồ chơi|The baby loves this toy.|Em bé thích món đồ chơi này.
📚|bookshelf|ˈbʊkʃelf|n|giá sách|The bookshelf is full.|Giá sách đầy sách.
🕰️|clock|klɑːk|n|đồng hồ|The clock says nine.|Đồng hồ chỉ chín giờ.
🧴|soap|soʊp|n|xà phòng|Wash your hands with soap.|Rửa tay bằng xà phòng.
🪥|toothbrush|ˈtuːθbrʌʃ|n|bàn chải đánh răng|Use a soft toothbrush.|Dùng bàn chải mềm.
🧻|towel|ˈtaʊəl|n|khăn tắm|Here is a clean towel.|Đây là chiếc khăn sạch.
🛏️|pillow|ˈpɪloʊ|n|cái gối|I need another pillow.|Tôi cần thêm một cái gối.
🛏️|blanket|ˈblæŋkɪt|n|cái chăn|It is cold; take a blanket.|Trời lạnh, hãy lấy chăn.
🍽️|table|ˈteɪbəl|n|cái bàn|Dinner is on the table.|Bữa tối đã dọn trên bàn.
🚰|faucet|ˈfɔːsɪt|n|vòi nước|Turn off the faucet.|Hãy khóa vòi nước.
🔌|socket|ˈsɑːkɪt|n|ổ cắm|Plug it into the socket.|Cắm nó vào ổ điện.
🧯|fire extinguisher|ˈfaɪər ɪkˌstɪŋɡwɪʃɚ|n|bình chữa cháy|Keep a fire extinguisher at home.|Hãy có bình chữa cháy ở nhà.
🏡|apartment|əˈpɑːrtmənt|n|căn hộ|They live in a small apartment.|Họ sống trong căn hộ nhỏ.
🏘️|neighbor|ˈneɪbɚ|n|hàng xóm|My neighbor is friendly.|Hàng xóm của tôi rất thân thiện.
🪴|plant|plænt|n|cây trồng|Water the plant every day.|Tưới cây mỗi ngày.
🧼|clean|kliːn|adj|sạch sẽ|The room is clean.|Căn phòng sạch sẽ.;tidy;dirty
🗑️|trash|træʃ|n|rác|Take out the trash.|Hãy mang rác ra ngoài.
🚪|floor|flɔːr|n|sàn nhà, tầng|The floor is wet.|Sàn nhà ướt.`),
    U('body', 'Cơ thể & sức khỏe', '🫀', '#ff647c', 'hotel', 'Phòng khám', `🧠|brain|breɪn|n|bộ não|The brain controls the body.|Bộ não điều khiển cơ thể.
👁️|eye|aɪ|n|con mắt|She has blue eyes.|Cô ấy có đôi mắt xanh.
👂|ear|ɪr|n|cái tai|My ear hurts.|Tai tôi bị đau.
👃|nose|noʊz|n|cái mũi|He has a runny nose.|Anh ấy bị sổ mũi.
👄|mouth|maʊθ|n|cái miệng|Open your mouth wide.|Hãy há miệng thật to.
🦷|tooth|tuːθ|n|cái răng|I have a loose tooth.|Tôi có một cái răng lung lay.
🖐️|hand|hænd|n|bàn tay|Wash your hands.|Hãy rửa tay.
🦶|foot|fʊt|n|bàn chân|My foot is sore.|Chân tôi bị đau.
🦵|leg|leɡ|n|cái chân|He broke his leg.|Anh ấy bị gãy chân.
💪|arm|ɑːrm|n|cánh tay|She raises her arm.|Cô ấy giơ tay lên.
🫁|lung|lʌŋ|n|lá phổi|Smoking harms the lungs.|Hút thuốc hại phổi.
❤️|heart|hɑːrt|n|trái tim|My heart beats fast.|Tim tôi đập nhanh.
🦴|bone|boʊn|n|xương|Milk makes bones strong.|Sữa giúp xương chắc khỏe.
💆|head|hed|n|cái đầu|I have a headache.|Tôi bị đau đầu.
🤒|fever|ˈfiːvɚ|n|cơn sốt|The child has a fever.|Đứa trẻ bị sốt.
🤧|cough|kɔːf|n|ho|I have a bad cough.|Tôi ho rất nặng.
🤕|pain|peɪn|n|cơn đau|I feel pain in my back.|Tôi thấy đau ở lưng.
💊|medicine|ˈmedɪsn|n|thuốc|Take this medicine twice a day.|Uống thuốc này hai lần một ngày.
🏥|hospital|ˈhɑːspɪtl|n|bệnh viện|He is in the hospital.|Anh ấy đang ở bệnh viện.
👨‍⚕️|doctor|ˈdɑːktɚ|n|bác sĩ|The doctor will see you now.|Bác sĩ sẽ khám cho bạn bây giờ.
👩‍⚕️|nurse|nɝːs|n|y tá|The nurse is very kind.|Cô y tá rất tử tế.
💉|injection|ɪnˈdʒekʃən|n|mũi tiêm|I am afraid of injections.|Tôi sợ tiêm.
🩹|bandage|ˈbændɪdʒ|n|băng gạc|Put a bandage on the cut.|Dán băng lên vết cắt.
😷|mask|mæsk|n|khẩu trang|Wear a mask in the hospital.|Hãy đeo khẩu trang ở bệnh viện.
🌡️|temperature|ˈtemprətʃɚ|n|nhiệt độ|Check your temperature.|Hãy đo nhiệt độ của bạn.
😴|tired|ˈtaɪɚd|adj|mệt mỏi|I am tired after work.|Tôi mệt sau giờ làm.;exhausted;energetic
🤢|sick|sɪk|adj|ốm, buồn nôn|She is sick today.|Hôm nay cô ấy bị ốm.;ill;healthy
💪|healthy|ˈhelθi|adj|khỏe mạnh|Eat fruit to stay healthy.|Ăn trái cây để khỏe mạnh.;fit;sick
🧘|exercise|ˈeksɚsaɪz|n|bài tập thể dục|Exercise is good for you.|Tập thể dục tốt cho bạn.
💤|sleep|sliːp|v|ngủ|I sleep eight hours a night.|Tôi ngủ tám tiếng mỗi đêm.
🥦|vitamin|ˈvaɪtəmɪn|n|vitamin|Fruit has many vitamins.|Trái cây có nhiều vitamin.
🩺|checkup|ˈtʃekʌp|n|khám sức khỏe|I have a checkup tomorrow.|Ngày mai tôi đi khám sức khỏe.
🦠|virus|ˈvaɪrəs|n|vi-rút|A virus causes the flu.|Vi-rút gây ra bệnh cúm.
🤧|cold|koʊld|n|cảm lạnh|I caught a cold.|Tôi bị cảm lạnh.
🧍|height|haɪt|n|chiều cao|What is your height?|Chiều cao của bạn là bao nhiêu?
⚖️|weight|weɪt|n|cân nặng|He wants to lose weight.|Anh ấy muốn giảm cân.
👅|tongue|tʌŋ|n|cái lưỡi|Show me your tongue.|Hãy thè lưỡi cho tôi xem.
👀|vision|ˈvɪʒən|n|thị lực|Her vision is clear.|Thị lực của cô ấy rất tốt.
👓|glasses|ˈɡlæsɪz|n|kính mắt|He wears glasses to read.|Anh ấy đeo kính để đọc.
🧴|skin|skɪn|n|làn da|Use cream for dry skin.|Dùng kem cho da khô.
💇|hair|her|n|mái tóc|She has long black hair.|Cô ấy có mái tóc đen dài.`),
    U('shop', 'Mua sắm & quần áo', '🛍️', '#35e08a', 'market', 'Siêu thị', `👕|shirt|ʃɝːt|n|áo sơ mi|This shirt is too small.|Chiếc áo này quá nhỏ.
👖|jeans|dʒiːnz|n|quần jeans|He wears blue jeans.|Anh ấy mặc quần jeans xanh.
👗|dress|dres|n|váy liền|She buys a red dress.|Cô ấy mua một chiếc váy đỏ.
🧥|jacket|ˈdʒækɪt|n|áo khoác|Take a jacket; it is cold.|Mang áo khoác nhé, trời lạnh.
👟|shoes|ʃuːz|n|đôi giày|These shoes are comfortable.|Đôi giày này rất thoải mái.
🧦|socks|sɑːks|n|đôi tất|I need new socks.|Tôi cần tất mới.
🧢|hat|hæt|n|cái mũ|He wears a hat in the sun.|Anh ấy đội mũ dưới nắng.
🧣|scarf|skɑːrf|n|khăn quàng|A scarf keeps you warm.|Khăn quàng giữ ấm cho bạn.
👜|bag|bæɡ|n|túi xách|Her bag is very light.|Túi của cô ấy rất nhẹ.
⌚|watch|wɑːtʃ|n|đồng hồ đeo tay|My watch is slow.|Đồng hồ của tôi chạy chậm.
💍|ring|rɪŋ|n|chiếc nhẫn|She wears a gold ring.|Cô ấy đeo nhẫn vàng.
🛒|cart|kɑːrt|n|xe đẩy hàng|Put it in the cart.|Hãy bỏ nó vào xe đẩy.
🏪|store|stɔːr|n|cửa hàng|The store opens at nine.|Cửa hàng mở lúc chín giờ.
💵|price|praɪs|n|giá cả|What is the price?|Giá là bao nhiêu?
💰|cheap|tʃiːp|adj|rẻ|This bag is cheap.|Chiếc túi này rẻ.;inexpensive;expensive
💎|expensive|ɪkˈspensɪv|adj|đắt|That watch is expensive.|Chiếc đồng hồ đó đắt.;costly;cheap
🏷️|discount|ˈdɪskaʊnt|n|giảm giá|There is a ten percent discount.|Có giảm giá mười phần trăm.
🧾|receipt|rɪˈsiːt|n|biên lai|Keep the receipt.|Hãy giữ biên lai.
💳|credit card|ˈkredɪt kɑːrd|n|thẻ tín dụng|Can I pay by credit card?|Tôi trả bằng thẻ tín dụng được không?
💵|cash|kæʃ|n|tiền mặt|I only have cash.|Tôi chỉ có tiền mặt.
🪙|coin|kɔɪn|n|đồng xu|He finds a coin.|Anh ấy nhặt được một đồng xu.
🧮|total|ˈtoʊtl|n|tổng cộng|The total is ten dollars.|Tổng cộng là mười đô.
🎁|gift|ɡɪft|n|quà tặng|This is a gift for you.|Đây là món quà cho bạn.
📏|size|saɪz|n|kích cỡ|What size do you wear?|Bạn mặc cỡ nào?
🚪|fitting room|ˈfɪtɪŋ ruːm|n|phòng thử đồ|The fitting room is on the left.|Phòng thử đồ ở bên trái.
🥛|milk|mɪlk|n|sữa|We need milk and eggs.|Chúng ta cần sữa và trứng.
🥖|baguette|bæˈɡet|n|bánh mì dài|A fresh baguette smells good.|Bánh mì dài mới ra lò rất thơm.
🧈|butter|ˈbʌtɚ|n|bơ|Spread butter on the bread.|Phết bơ lên bánh mì.
🍚|sugar|ˈʃʊɡɚ|n|đường|I take no sugar in my tea.|Tôi không cho đường vào trà.
🫗|oil|ɔɪl|n|dầu ăn|Heat the oil first.|Hãy làm nóng dầu trước.
📦|package|ˈpækɪdʒ|n|gói hàng|A package arrived today.|Hôm nay có một gói hàng đến.
🏬|mall|mɔːl|n|trung tâm thương mại|We walk around the mall.|Chúng tôi đi dạo trong trung tâm thương mại.
🛍️|shopping|ˈʃɑːpɪŋ|n|việc mua sắm|I like shopping online.|Tôi thích mua sắm trực tuyến.
🏧|ATM|ˌeɪ tiː ˈem|n|máy rút tiền|There is an ATM nearby.|Gần đây có máy ATM.
🧴|perfume|ˈpɝːfjuːm|n|nước hoa|She wears sweet perfume.|Cô ấy dùng nước hoa ngọt.
🕶️|sunglasses|ˈsʌnɡlæsɪz|n|kính râm|Wear sunglasses in the sun.|Hãy đeo kính râm dưới nắng.
🧤|gloves|ɡlʌvz|n|găng tay|Wear gloves in winter.|Mùa đông hãy đeo găng tay.
🩳|shorts|ʃɔːrts|n|quần soóc|He wears shorts in summer.|Anh ấy mặc quần soóc vào mùa hè.
🛍️|sale|seɪl|n|đợt giảm giá|The sale ends on Friday.|Đợt giảm giá kết thúc vào thứ Sáu.
🏷️|brand|brænd|n|thương hiệu|This brand is famous.|Thương hiệu này nổi tiếng.`),
    U('city', 'Thành phố & giao thông', '🚦', '#ffcf6a', 'street', 'Đường phố', `🚗|car|kɑːr|n|ô tô|My car is red.|Xe của tôi màu đỏ.
🚕|taxi|ˈtæksi|n|xe taxi|Let us take a taxi.|Chúng ta đi taxi nhé.
🚌|bus stop|ˈbʌs stɑːp|n|trạm xe buýt|The bus stop is near.|Trạm xe buýt ở gần đây.
🚇|subway|ˈsʌbweɪ|n|tàu điện ngầm|I take the subway to work.|Tôi đi tàu điện ngầm đi làm.
🚲|bicycle|ˈbaɪsɪkəl|n|xe đạp|She rides a bicycle.|Cô ấy đi xe đạp.
🏍️|motorbike|ˈmoʊtɚbaɪk|n|xe máy|Many people ride motorbikes.|Nhiều người đi xe máy.
🚦|traffic light|ˈtræfɪk laɪt|n|đèn giao thông|Stop at the red traffic light.|Dừng lại ở đèn đỏ.
🚸|crosswalk|ˈkrɔːswɔːk|n|vạch qua đường|Use the crosswalk.|Hãy đi qua vạch qua đường.
🛣️|road|roʊd|n|con đường|The road is wide.|Con đường rộng.
🌉|bridge|brɪdʒ|n|cây cầu|We cross the bridge.|Chúng tôi đi qua cầu.
🏢|building|ˈbɪldɪŋ|n|tòa nhà|That building is tall.|Tòa nhà đó rất cao.
🏛️|museum|mjuˈziːəm|n|bảo tàng|The museum is free today.|Hôm nay bảo tàng miễn phí.
⛪|church|tʃɝːtʃ|n|nhà thờ|The church is very old.|Nhà thờ này rất cổ.
🏦|bank|bæŋk|n|ngân hàng|The bank closes at five.|Ngân hàng đóng cửa lúc năm giờ.
📮|post office|ˈpoʊst ɔːfɪs|n|bưu điện|I go to the post office.|Tôi đến bưu điện.
👮|police|pəˈliːs|n|cảnh sát|Call the police.|Hãy gọi cảnh sát.
🚒|fire truck|ˈfaɪər trʌk|n|xe cứu hỏa|A fire truck passes by.|Một chiếc xe cứu hỏa chạy qua.
🚑|ambulance|ˈæmbjələns|n|xe cấp cứu|The ambulance arrives quickly.|Xe cấp cứu đến rất nhanh.
⛽|gas station|ˈɡæs steɪʃən|n|trạm xăng|Is there a gas station near here?|Gần đây có trạm xăng không?
🅿️|parking|ˈpɑːrkɪŋ|n|chỗ đỗ xe|There is no parking here.|Ở đây không có chỗ đỗ xe.
🧭|direction|dəˈrekʃən|n|phương hướng|Ask for directions.|Hãy hỏi đường.
🗺️|corner|ˈkɔːrnɚ|n|góc phố|Turn left at the corner.|Rẽ trái ở góc phố.
➡️|straight|streɪt|adv|thẳng|Go straight for two blocks.|Đi thẳng hai dãy phố.
↩️|turn|tɝːn|v|rẽ|Turn right at the light.|Rẽ phải ở đèn giao thông.
🏙️|downtown|ˌdaʊnˈtaʊn|n|trung tâm thành phố|I work downtown.|Tôi làm việc ở trung tâm thành phố.
🌆|traffic|ˈtræfɪk|n|giao thông|The traffic is heavy.|Giao thông rất đông.
🏘️|suburb|ˈsʌbɝːb|n|vùng ngoại ô|They live in the suburbs.|Họ sống ở ngoại ô.
🚏|passenger|ˈpæsɪndʒɚ|n|hành khách|Each passenger has a ticket.|Mỗi hành khách đều có vé.
🛺|driver|ˈdraɪvɚ|n|tài xế|The driver is polite.|Tài xế rất lịch sự.
🎫|ticket|ˈtɪkɪt|n|vé|One ticket, please.|Cho tôi một vé.
🛴|scooter|ˈskuːtɚ|n|xe trượt scooter|The boy rides a scooter.|Cậu bé đi xe scooter.
⛲|fountain|ˈfaʊntn|n|đài phun nước|Kids play near the fountain.|Trẻ em chơi gần đài phun nước.
🏟️|stadium|ˈsteɪdiəm|n|sân vận động|The stadium is full.|Sân vận động chật kín.
🏫|library|ˈlaɪbreri|n|thư viện|The library is quiet.|Thư viện rất yên tĩnh.
🏨|downtown hotel|ˈdaʊntaʊn hoʊˈtel|n|khách sạn trung tâm|We stay in a downtown hotel.|Chúng tôi ở khách sạn trung tâm.
🚧|construction|kənˈstrʌkʃən|n|công trình xây dựng|The road is under construction.|Con đường đang được thi công.
🛑|stop sign|ˈstɑːp saɪn|n|biển báo dừng|Stop at the stop sign.|Dừng lại ở biển báo dừng.
🌃|night|naɪt|n|ban đêm|The city is bright at night.|Thành phố sáng rực vào ban đêm.
🧍|pedestrian|pəˈdestriən|n|người đi bộ|Watch for pedestrians.|Hãy chú ý người đi bộ.
🚶|sidewalk|ˈsaɪdwɔːk|n|vỉa hè|Walk on the sidewalk.|Hãy đi trên vỉa hè.`),
    U('nature', 'Thiên nhiên & thời tiết', '🌿', '#7ae582', 'park', 'Công viên', `☀️|sun|sʌn|n|mặt trời|The sun is bright today.|Hôm nay mặt trời chói chang.
🌙|moon|muːn|n|mặt trăng|The moon is full tonight.|Đêm nay trăng tròn.
⭐|star|stɑːr|n|ngôi sao|I see a bright star.|Tôi thấy một ngôi sao sáng.
☁️|cloud|klaʊd|n|đám mây|A big cloud covers the sun.|Một đám mây lớn che mặt trời.
🌧️|rain|reɪn|n|mưa|Take an umbrella; it will rain.|Mang ô nhé, trời sắp mưa.
⛈️|storm|stɔːrm|n|cơn bão|A storm is coming.|Một cơn bão đang đến.
❄️|snow|snoʊ|n|tuyết|Children play in the snow.|Trẻ em chơi trong tuyết.
🌬️|wind|wɪnd|n|gió|The wind is strong.|Gió rất mạnh.
🌈|rainbow|ˈreɪnboʊ|n|cầu vồng|Look at the rainbow!|Nhìn cầu vồng kìa!
🌡️|weather|ˈweðɚ|n|thời tiết|How is the weather?|Thời tiết thế nào?
🌴|tree|triː|n|cái cây|We sit under a big tree.|Chúng tôi ngồi dưới gốc cây lớn.
🌸|flower|ˈflaʊɚ|n|bông hoa|She gives me a flower.|Cô ấy tặng tôi một bông hoa.
🍃|leaf|liːf|n|chiếc lá|A leaf falls down.|Một chiếc lá rơi xuống.
🌾|grass|ɡræs|n|cỏ|The grass is green.|Cỏ xanh mướt.
⛰️|mountain|ˈmaʊntn|n|ngọn núi|We climb the mountain.|Chúng tôi leo núi.
🌊|ocean|ˈoʊʃn|n|đại dương|The ocean is deep.|Đại dương rất sâu.
🏖️|beach|biːtʃ|n|bãi biển|We walk on the beach.|Chúng tôi đi dạo trên bãi biển.
🏞️|river|ˈrɪvɚ|n|dòng sông|The river is long.|Con sông rất dài.
🏝️|island|ˈaɪlənd|n|hòn đảo|They visit a small island.|Họ thăm một hòn đảo nhỏ.
🌋|volcano|vɑːlˈkeɪnoʊ|n|núi lửa|The volcano is active.|Ngọn núi lửa đang hoạt động.
🌲|forest|ˈfɔːrɪst|n|khu rừng|We hike in the forest.|Chúng tôi đi bộ đường dài trong rừng.
🏜️|desert|ˈdezɚt|n|sa mạc|The desert is very dry.|Sa mạc rất khô.
💧|lake|leɪk|n|cái hồ|We swim in the lake.|Chúng tôi bơi ở hồ.
🪨|rock|rɑːk|n|tảng đá|He sits on a rock.|Anh ấy ngồi trên tảng đá.
🌍|earth|ɝːθ|n|trái đất|We must protect the earth.|Chúng ta phải bảo vệ trái đất.
🦋|butterfly|ˈbʌtɚflaɪ|n|con bướm|A butterfly lands on a flower.|Một con bướm đậu trên bông hoa.
🐝|bee|biː|n|con ong|A bee makes honey.|Con ong làm ra mật.
🐘|elephant|ˈelɪfənt|n|con voi|The elephant is huge.|Con voi rất to.
🦁|lion|ˈlaɪən|n|sư tử|The lion is the king of animals.|Sư tử là vua của muôn loài.
🐯|tiger|ˈtaɪɡɚ|n|con hổ|The tiger runs fast.|Con hổ chạy nhanh.
🐒|monkey|ˈmʌŋki|n|con khỉ|The monkey eats a banana.|Con khỉ ăn chuối.
🐻|bear|ber|n|con gấu|A bear sleeps in winter.|Gấu ngủ đông vào mùa đông.
🦊|fox|fɑːks|n|con cáo|The fox is clever.|Con cáo rất tinh khôn.
🐢|turtle|ˈtɝːtl|n|con rùa|The turtle walks slowly.|Con rùa đi chậm.
🐸|frog|frɔːɡ|n|con ếch|A frog jumps into the pond.|Một con ếch nhảy xuống ao.
🦅|eagle|ˈiːɡl|n|chim đại bàng|The eagle flies high.|Đại bàng bay rất cao.
🐬|dolphin|ˈdɑːlfɪn|n|cá heo|Dolphins are smart.|Cá heo rất thông minh.
🌞|sunny|ˈsʌni|adj|nắng|It is sunny today.|Hôm nay trời nắng.;bright;cloudy
🥶|freezing|ˈfriːzɪŋ|adj|lạnh cóng|It is freezing outside.|Ngoài trời lạnh cóng.;icy;boiling
🌫️|foggy|ˈfɑːɡi|adj|có sương mù|It is foggy this morning.|Sáng nay có sương mù.
🔥|fire|ˈfaɪɚ|n|ngọn lửa|Keep away from the fire.|Hãy tránh xa ngọn lửa.`),
    U('tech', 'Công nghệ', '💻', '#6aa8ff', 'office', 'Văn phòng công nghệ', `💻|laptop|ˈlæptɑːp|n|máy tính xách tay|I work on my laptop.|Tôi làm việc trên máy tính xách tay.
📱|smartphone|ˈsmɑːrtfoʊn|n|điện thoại thông minh|He checks his smartphone.|Anh ấy xem điện thoại.
⌨️|keyboard|ˈkiːbɔːrd|n|bàn phím|The keyboard is wireless.|Bàn phím này không dây.
🖱️|mouse|maʊs|n|chuột máy tính|Click the left mouse button.|Nhấp nút chuột trái.
🖥️|screen|skriːn|n|màn hình|The screen is too bright.|Màn hình sáng quá.
🖨️|printer|ˈprɪntɚ|n|máy in|The printer is out of paper.|Máy in hết giấy.
🔋|battery|ˈbætəri|n|pin|My battery is low.|Pin của tôi sắp hết.
🔌|charger|ˈtʃɑːrdʒɚ|n|bộ sạc|Do you have a charger?|Bạn có bộ sạc không?
🎧|headphones|ˈhedfoʊnz|n|tai nghe|She wears headphones.|Cô ấy đeo tai nghe.
📷|camera|ˈkæmərə|n|máy ảnh|This camera takes great photos.|Chiếc máy ảnh này chụp ảnh đẹp.
📡|internet|ˈɪntɚnet|n|mạng internet|The internet is slow today.|Hôm nay mạng chậm.
📶|wifi|ˈwaɪfaɪ|n|wifi|What is the wifi password?|Mật khẩu wifi là gì?
🌐|website|ˈwebsaɪt|n|trang web|Visit our website.|Hãy truy cập trang web của chúng tôi.
📧|message|ˈmesɪdʒ|n|tin nhắn|Send me a message.|Hãy gửi cho tôi một tin nhắn.
🔐|password|ˈpæswɝːd|n|mật khẩu|Never share your password.|Đừng bao giờ chia sẻ mật khẩu.
👤|account|əˈkaʊnt|n|tài khoản|Create a new account.|Hãy tạo một tài khoản mới.
⬇️|download|ˈdaʊnloʊd|v|tải xuống|Download the file now.|Hãy tải tệp xuống ngay.
⬆️|upload|ˈʌploʊd|v|tải lên|Upload your photos.|Hãy tải ảnh của bạn lên.
🔍|search|sɝːtʃ|v|tìm kiếm|Search for the answer online.|Hãy tìm câu trả lời trên mạng.
💾|file|faɪl|n|tệp tin|Save the file.|Hãy lưu tệp lại.
📁|folder|ˈfoʊldɚ|n|thư mục|Open the folder.|Hãy mở thư mục.
🧑‍💻|software|ˈsɔːftwer|n|phần mềm|Update the software.|Hãy cập nhật phần mềm.
📲|app|æp|n|ứng dụng|This app is free.|Ứng dụng này miễn phí.
🤖|robot|ˈroʊbɑːt|n|người máy|The robot cleans the floor.|Người máy lau sàn nhà.
🛰️|satellite|ˈsætəlaɪt|n|vệ tinh|A satellite orbits the earth.|Vệ tinh quay quanh trái đất.
🚀|rocket|ˈrɑːkɪt|n|tên lửa|The rocket launches tomorrow.|Ngày mai tên lửa được phóng.
🎮|video game|ˈvɪdioʊ ɡeɪm|n|trò chơi điện tử|They play a video game.|Họ chơi một trò chơi điện tử.
📺|video|ˈvɪdioʊ|n|video|Watch this short video.|Hãy xem video ngắn này.
💽|data|ˈdeɪtə|n|dữ liệu|We store the data safely.|Chúng tôi lưu dữ liệu an toàn.
🛡️|security|sɪˈkjʊrəti|n|bảo mật|Security is very important.|Bảo mật rất quan trọng.
🧠|artificial intelligence|ˌɑːrtɪˈfɪʃl ɪnˈtelɪdʒəns|n|trí tuệ nhân tạo|Artificial intelligence helps us learn.|Trí tuệ nhân tạo giúp chúng ta học.
📊|chart|tʃɑːrt|n|biểu đồ|The chart shows the results.|Biểu đồ cho thấy kết quả.
🔗|link|lɪŋk|n|liên kết|Click the link below.|Hãy bấm vào liên kết bên dưới.
🖼️|picture|ˈpɪktʃɚ|n|bức ảnh|Take a picture of the view.|Hãy chụp ảnh khung cảnh.
📞|call|kɔːl|v|gọi điện|I will call you tonight.|Tối nay tôi sẽ gọi cho bạn.
🔔|notification|ˌnoʊtɪfɪˈkeɪʃn|n|thông báo|I get a notification.|Tôi nhận được một thông báo.
⚙️|setting|ˈsetɪŋ|n|cài đặt|Change the setting.|Hãy thay đổi cài đặt.
🔄|update|ʌpˈdeɪt|v|cập nhật|Please update the app.|Làm ơn cập nhật ứng dụng.
🕹️|online|ˈɑːnlaɪn|adj|trực tuyến|I study online.|Tôi học trực tuyến.;connected;offline`),
    U('travel', 'Du lịch & sân bay', '✈️', '#4fd1ff', 'airport', 'Sân bay', `✈️|flight|flaɪt|n|chuyến bay|My flight is at noon.|Chuyến bay của tôi lúc trưa.
🧳|luggage|ˈlʌɡɪdʒ|n|hành lý|Where is my luggage?|Hành lý của tôi đâu?
🛂|passport|ˈpæspɔːrt|n|hộ chiếu|Show your passport, please.|Xin cho xem hộ chiếu.
🎟️|boarding pass|ˈbɔːrdɪŋ pæs|n|thẻ lên máy bay|Here is my boarding pass.|Thẻ lên máy bay của tôi đây.
🛫|departure|dɪˈpɑːrtʃɚ|n|giờ khởi hành|The departure is at six.|Giờ khởi hành là sáu giờ.
🛬|arrival|əˈraɪvl|n|giờ đến|The arrival is on time.|Giờ đến đúng giờ.
🚪|gate|ɡeɪt|n|cổng ra máy bay|Go to gate twelve.|Hãy đến cổng số mười hai.
🛃|customs|ˈkʌstəmz|n|hải quan|We pass through customs.|Chúng tôi đi qua hải quan.
🔎|security check|sɪˈkjʊrəti tʃek|n|kiểm tra an ninh|The security check is quick.|Kiểm tra an ninh rất nhanh.
💺|seat|siːt|n|chỗ ngồi|I have a window seat.|Tôi có chỗ ngồi cạnh cửa sổ.
🧑‍✈️|pilot|ˈpaɪlət|n|phi công|The pilot says hello.|Phi công chào hành khách.
👩‍✈️|flight attendant|ˈflaɪt əˌtendənt|n|tiếp viên hàng không|The flight attendant is kind.|Tiếp viên hàng không rất tử tế.
🏨|reservation|ˌrezɚˈveɪʃn|n|đặt chỗ|I have a reservation.|Tôi đã đặt chỗ.
🛎️|reception|rɪˈsepʃn|n|quầy lễ tân|Ask at the reception.|Hãy hỏi ở quầy lễ tân.
🔑|room key|ˈruːm kiː|n|chìa khóa phòng|Here is your room key.|Đây là chìa khóa phòng của bạn.
🛏️|single room|ˈsɪŋɡl ruːm|n|phòng đơn|I need a single room.|Tôi cần một phòng đơn.
🛏️|double room|ˈdʌbl ruːm|n|phòng đôi|We book a double room.|Chúng tôi đặt phòng đôi.
🏖️|vacation|veɪˈkeɪʃn|n|kỳ nghỉ|We go on vacation in July.|Chúng tôi đi nghỉ vào tháng bảy.
🗺️|tour|tʊr|n|chuyến tham quan|Join a city tour.|Hãy tham gia chuyến tham quan thành phố.
🧭|guide|ɡaɪd|n|hướng dẫn viên|The guide speaks English.|Hướng dẫn viên nói tiếng Anh.
📸|souvenir|ˌsuːvəˈnɪr|n|quà lưu niệm|I buy a small souvenir.|Tôi mua một món quà lưu niệm nhỏ.
🌍|abroad|əˈbrɔːd|adv|ở nước ngoài|She studies abroad.|Cô ấy học ở nước ngoài.
💱|currency|ˈkɝːənsi|n|tiền tệ|What currency do they use?|Họ dùng loại tiền nào?
🗓️|schedule|ˈskedʒuːl|n|lịch trình|Check the flight schedule.|Hãy xem lịch bay.
⏰|delay|dɪˈleɪ|n|sự chậm trễ|There is a two-hour delay.|Có sự chậm trễ hai tiếng.
❌|cancel|ˈkænsl|v|hủy|They cancel the flight.|Họ hủy chuyến bay.
🚆|train station|ˈtreɪn steɪʃn|n|ga tàu|The train station is busy.|Ga tàu rất đông.
🚢|ship|ʃɪp|n|con tàu|We travel by ship.|Chúng tôi đi bằng tàu thủy.
⛺|camping|ˈkæmpɪŋ|n|cắm trại|We go camping in summer.|Chúng tôi đi cắm trại vào mùa hè.
🎒|backpack|ˈbækpæk|n|ba lô|My backpack is heavy.|Ba lô của tôi nặng.
🗼|tourist|ˈtʊrɪst|n|khách du lịch|Many tourists visit Hanoi.|Nhiều du khách đến Hà Nội.
🏯|castle|ˈkæsl|n|lâu đài|We visit an old castle.|Chúng tôi thăm một lâu đài cổ.
🌅|sunrise|ˈsʌnraɪz|n|bình minh|The sunrise is beautiful.|Bình minh thật đẹp.
🌇|sunset|ˈsʌnset|n|hoàng hôn|We watch the sunset.|Chúng tôi ngắm hoàng hôn.
📍|destination|ˌdestɪˈneɪʃn|n|điểm đến|Paris is our destination.|Paris là điểm đến của chúng tôi.
🛄|baggage claim|ˈbæɡɪdʒ kleɪm|n|nơi nhận hành lý|Wait at the baggage claim.|Hãy đợi ở nơi nhận hành lý.
🏷️|visa|ˈviːzə|n|thị thực|You need a visa.|Bạn cần có thị thực.
🧴|insurance|ɪnˈʃʊrəns|n|bảo hiểm|Travel insurance is useful.|Bảo hiểm du lịch rất hữu ích.
🚖|airport shuttle|ˈerpɔːrt ˈʃʌtl|n|xe đưa đón sân bay|The airport shuttle is free.|Xe đưa đón sân bay miễn phí.
🔁|round trip|ˈraʊnd trɪp|n|vé khứ hồi|I want a round trip ticket.|Tôi muốn vé khứ hồi.`),
    U('work', 'Công việc & văn phòng', '💼', '#a3a3a3', 'office', 'Văn phòng', `💼|job|dʒɑːb|n|công việc|I am looking for a job.|Tôi đang tìm việc.
🧑‍💼|boss|bɔːs|n|sếp|My boss is fair.|Sếp của tôi công bằng.
🤝|colleague|ˈkɑːliːɡ|n|đồng nghiệp|My colleague helps me.|Đồng nghiệp giúp tôi.
👥|team|tiːm|n|đội nhóm|We work as a team.|Chúng tôi làm việc theo nhóm.
📅|meeting|ˈmiːtɪŋ|n|cuộc họp|The meeting starts at ten.|Cuộc họp bắt đầu lúc mười giờ.
📝|resume|ˈrezəmeɪ|n|sơ yếu lý lịch|Send me your resume.|Hãy gửi cho tôi sơ yếu lý lịch.
🎤|interview|ˈɪntɚvjuː|n|buổi phỏng vấn|I have a job interview.|Tôi có buổi phỏng vấn xin việc.
💵|salary|ˈsæləri|n|tiền lương|The salary is good.|Mức lương tốt.
🗂️|project|ˈprɑːdʒekt|n|dự án|This project is important.|Dự án này quan trọng.
⏳|deadline|ˈdedlaɪn|n|hạn chót|The deadline is Friday.|Hạn chót là thứ Sáu.
📈|report|rɪˈpɔːrt|n|báo cáo|I write a weekly report.|Tôi viết báo cáo hàng tuần.
🎯|goal|ɡoʊl|n|mục tiêu|Our goal is clear.|Mục tiêu của chúng tôi rõ ràng.
📋|task|tæsk|n|nhiệm vụ|Finish this task today.|Hãy hoàn thành nhiệm vụ này hôm nay.
🏢|company|ˈkʌmpəni|n|công ty|She works for a big company.|Cô ấy làm cho một công ty lớn.
🏭|factory|ˈfæktəri|n|nhà máy|He works in a factory.|Anh ấy làm trong nhà máy.
🧑‍🏫|manager|ˈmænɪdʒɚ|n|quản lý|The manager is in a meeting.|Quản lý đang họp.
👩‍💻|engineer|ˌendʒɪˈnɪr|n|kỹ sư|He is a software engineer.|Anh ấy là kỹ sư phần mềm.
🧑‍🍳|chef|ʃef|n|đầu bếp|The chef cooks well.|Đầu bếp nấu rất ngon.
🧑‍🏫|teacher|ˈtiːtʃɚ|n|giáo viên|My teacher is kind.|Giáo viên của tôi tốt bụng.
🧑‍🌾|farmer|ˈfɑːrmɚ|n|nông dân|The farmer grows rice.|Người nông dân trồng lúa.
🧑‍🔧|mechanic|məˈkænɪk|n|thợ máy|The mechanic fixes my car.|Thợ máy sửa xe cho tôi.
👨‍🎨|artist|ˈɑːrtɪst|n|nghệ sĩ|She is a talented artist.|Cô ấy là nghệ sĩ tài năng.
✍️|writer|ˈraɪtɚ|n|nhà văn|He wants to be a writer.|Anh ấy muốn trở thành nhà văn.
🧑‍⚖️|lawyer|ˈlɔːjɚ|n|luật sư|The lawyer reads the contract.|Luật sư đọc hợp đồng.
📄|contract|ˈkɑːntrækt|n|hợp đồng|Sign the contract here.|Hãy ký hợp đồng ở đây.
✉️|email|ˈiːmeɪl|n|thư điện tử|I will send an email.|Tôi sẽ gửi một email.
☎️|phone call|ˈfoʊn kɔːl|n|cuộc gọi điện|I have an important phone call.|Tôi có một cuộc gọi quan trọng.
🖇️|attachment|əˈtætʃmənt|n|tệp đính kèm|See the attachment.|Hãy xem tệp đính kèm.
🗓️|appointment|əˈpɔɪntmənt|n|cuộc hẹn|I have an appointment at two.|Tôi có cuộc hẹn lúc hai giờ.
🕘|overtime|ˈoʊvɚtaɪm|n|làm thêm giờ|He works overtime.|Anh ấy làm thêm giờ.
🏖️|holiday|ˈhɑːlɪdeɪ|n|ngày nghỉ lễ|Tomorrow is a holiday.|Ngày mai là ngày nghỉ lễ.
🤒|sick leave|ˈsɪk liːv|n|nghỉ ốm|She takes sick leave.|Cô ấy nghỉ ốm.
🎓|experience|ɪkˈspɪriəns|n|kinh nghiệm|I have two years of experience.|Tôi có hai năm kinh nghiệm.
🧰|skill|skɪl|n|kỹ năng|Communication is a key skill.|Giao tiếp là kỹ năng then chốt.
🏆|promotion|prəˈmoʊʃn|n|sự thăng chức|She gets a promotion.|Cô ấy được thăng chức.
🚪|resign|rɪˈzaɪn|v|từ chức|He decides to resign.|Anh ấy quyết định từ chức.
🆕|hire|haɪr|v|thuê, tuyển|They hire new staff.|Họ tuyển nhân viên mới.
💬|presentation|ˌprezənˈteɪʃn|n|bài thuyết trình|My presentation is tomorrow.|Bài thuyết trình của tôi vào ngày mai.
📌|client|ˈklaɪənt|n|khách hàng|The client is happy.|Khách hàng hài lòng.
💹|profit|ˈprɑːfɪt|n|lợi nhuận|The company makes a profit.|Công ty có lợi nhuận.
🤲|support|səˈpɔːrt|n|sự hỗ trợ|Thank you for your support.|Cảm ơn sự hỗ trợ của bạn.`),
    U('study', 'Học tập & trường học', '🎓', '#f4e04d', 'school', 'Lớp học', `📖|textbook|ˈtekstbʊk|n|sách giáo khoa|Open your textbook.|Hãy mở sách giáo khoa.
📓|notebook|ˈnoʊtbʊk|n|quyển vở|Write it in your notebook.|Hãy viết vào vở.
✏️|pencil|ˈpensl|n|bút chì|I need a sharp pencil.|Tôi cần một cây bút chì nhọn.
🧽|eraser|ɪˈreɪsɚ|n|cục tẩy|Use an eraser.|Hãy dùng cục tẩy.
📏|ruler|ˈruːlɚ|n|cây thước|Draw a line with a ruler.|Kẻ đường thẳng bằng thước.
🎒|schoolbag|ˈskuːlbæɡ|n|cặp sách|Her schoolbag is heavy.|Cặp sách của cô ấy nặng.
🖍️|crayon|ˈkreɪɑːn|n|bút sáp màu|The child uses a red crayon.|Đứa trẻ dùng bút sáp đỏ.
🧮|calculator|ˈkælkjuleɪtɚ|n|máy tính bỏ túi|Use a calculator for this.|Hãy dùng máy tính bỏ túi cho bài này.
📐|math|mæθ|n|môn toán|Math is my favorite subject.|Toán là môn tôi thích nhất.
🔬|science|ˈsaɪəns|n|môn khoa học|We do a science experiment.|Chúng tôi làm thí nghiệm khoa học.
🌍|geography|dʒiˈɑːɡrəfi|n|môn địa lý|Geography is about places.|Địa lý nói về các vùng đất.
🏛️|history|ˈhɪstri|n|lịch sử|History is interesting.|Lịch sử rất thú vị.
🎨|art|ɑːrt|n|mỹ thuật|We have art on Monday.|Thứ Hai chúng tôi có tiết mỹ thuật.
🎵|music|ˈmjuːzɪk|n|âm nhạc|I like music class.|Tôi thích giờ âm nhạc.
🏃|physical education|ˌfɪzɪkl edʒuˈkeɪʃn|n|giáo dục thể chất|Physical education is fun.|Giờ thể dục rất vui.
📝|exam|ɪɡˈzæm|n|kỳ thi|I have an exam tomorrow.|Ngày mai tôi có bài thi.
📊|grade|ɡreɪd|n|điểm số|She gets a good grade.|Cô ấy được điểm cao.
✅|answer|ˈænsɚ|n|câu trả lời|Is this the right answer?|Đây có phải câu trả lời đúng không?
❓|question|ˈkwestʃən|n|câu hỏi|May I ask a question?|Tôi hỏi một câu được không?
📚|subject|ˈsʌbdʒɪkt|n|môn học|What is your favorite subject?|Môn học yêu thích của bạn là gì?
🗓️|timetable|ˈtaɪmteɪbl|n|thời khóa biểu|Check the timetable.|Hãy xem thời khóa biểu.
👩‍🎓|graduate|ˈɡrædʒueɪt|v|tốt nghiệp|She will graduate in June.|Cô ấy sẽ tốt nghiệp vào tháng sáu.
🎓|degree|dɪˈɡriː|n|bằng cấp|He has a university degree.|Anh ấy có bằng đại học.
🏫|campus|ˈkæmpəs|n|khuôn viên trường|The campus is green.|Khuôn viên trường xanh mát.
🛏️|dormitory|ˈdɔːrmətɔːri|n|ký túc xá|I live in a dormitory.|Tôi sống trong ký túc xá.
📚|library card|ˈlaɪbreri kɑːrd|n|thẻ thư viện|Show your library card.|Hãy xuất trình thẻ thư viện.
🧑‍🎓|classmate|ˈklæsmeɪt|n|bạn cùng lớp|My classmate is smart.|Bạn cùng lớp tôi rất thông minh.
🎒|lecture|ˈlektʃɚ|n|bài giảng|The lecture is interesting.|Bài giảng rất thú vị.
🔬|experiment|ɪkˈsperɪmənt|n|thí nghiệm|We do an experiment.|Chúng tôi làm một thí nghiệm.
📖|vocabulary|voʊˈkæbjəleri|n|từ vựng|Learn ten words of vocabulary.|Hãy học mười từ vựng.
🔤|grammar|ˈɡræmɚ|n|ngữ pháp|English grammar is useful.|Ngữ pháp tiếng Anh rất hữu ích.
🗣️|pronunciation|prəˌnʌnsiˈeɪʃn|n|cách phát âm|Her pronunciation is clear.|Cách phát âm của cô ấy rất rõ.
✍️|essay|ˈeseɪ|n|bài luận|I write an essay.|Tôi viết một bài luận.
🏅|scholarship|ˈskɑːlɚʃɪp|n|học bổng|He wins a scholarship.|Anh ấy giành được học bổng.
👩‍🏫|professor|prəˈfesɚ|n|giáo sư|The professor gives a talk.|Giáo sư có một bài nói chuyện.
🧑‍🎓|homework|ˈhoʊmwɝːk|n|bài tập về nhà|Do your homework first.|Hãy làm bài tập về nhà trước.
📆|semester|səˈmestɚ|n|học kỳ|The semester starts in September.|Học kỳ bắt đầu vào tháng chín.
🏆|certificate|sɚˈtɪfɪkət|n|chứng chỉ|I receive a certificate.|Tôi nhận được chứng chỉ.
🤓|smart|smɑːrt|adj|thông minh|She is a smart student.|Cô ấy là học sinh thông minh.;clever;stupid
📌|remember|rɪˈmembɚ|v|nhớ|Remember to bring a pen.|Hãy nhớ mang theo bút.;recall;forget
🧠|understand|ˌʌndɚˈstænd|v|hiểu|Do you understand?|Bạn có hiểu không?;get;misunderstand`),
    U('feel', 'Cảm xúc & tính cách', '😊', '#ff8ac0', 'campus', 'Sân trường', `😊|happy|ˈhæpi|adj|vui vẻ|I am happy today.|Hôm nay tôi vui.;glad;sad
😢|sad|sæd|adj|buồn|He feels sad.|Anh ấy cảm thấy buồn.;unhappy;happy
😡|angry|ˈæŋɡri|adj|tức giận|She is angry with him.|Cô ấy giận anh ấy.;mad;calm
😨|afraid|əˈfreɪd|adj|sợ hãi|I am afraid of dogs.|Tôi sợ chó.;scared;brave
😲|surprised|sɚˈpraɪzd|adj|ngạc nhiên|We are surprised by the news.|Chúng tôi ngạc nhiên trước tin này.
😍|excited|ɪkˈsaɪtɪd|adj|hào hứng|The kids are excited.|Bọn trẻ rất hào hứng.;thrilled;bored
😴|bored|bɔːrd|adj|chán|I am bored at home.|Tôi chán khi ở nhà.;uninterested;interested
😰|nervous|ˈnɝːvəs|adj|lo lắng|I feel nervous before the test.|Tôi lo lắng trước kỳ thi.;anxious;calm
😌|calm|kɑːm|adj|bình tĩnh|Stay calm, please.|Xin hãy bình tĩnh.;relaxed;nervous
🥰|love|lʌv|v|yêu|I love my family.|Tôi yêu gia đình tôi.;adore;hate
😤|proud|praʊd|adj|tự hào|I am proud of you.|Tôi tự hào về bạn.
🤗|kind|kaɪnd|adj|tốt bụng|She is very kind.|Cô ấy rất tốt bụng.;generous;cruel
🤝|friendly|ˈfrendli|adj|thân thiện|The staff is friendly.|Nhân viên thân thiện.;warm;unfriendly
💪|brave|breɪv|adj|dũng cảm|The firefighter is brave.|Người lính cứu hỏa rất dũng cảm.;courageous;cowardly
🤫|shy|ʃaɪ|adj|nhút nhát|The boy is shy.|Cậu bé nhút nhát.;timid;outgoing
😎|confident|ˈkɑːnfɪdənt|adj|tự tin|Be confident when you speak.|Hãy tự tin khi nói.;sure;insecure
🙂|polite|pəˈlaɪt|adj|lịch sự|He is always polite.|Anh ấy luôn lịch sự.;courteous;rude
😒|lazy|ˈleɪzi|adj|lười biếng|Do not be lazy.|Đừng lười biếng.;idle;hard-working
💼|hard-working|ˌhɑːrd ˈwɝːkɪŋ|adj|chăm chỉ|She is hard-working.|Cô ấy chăm chỉ.;diligent;lazy
😆|funny|ˈfʌni|adj|hài hước|He tells funny stories.|Anh ấy kể chuyện hài hước.;humorous;serious
🤔|curious|ˈkjʊriəs|adj|tò mò|Kids are curious.|Trẻ em rất tò mò.;inquisitive;indifferent
😟|worried|ˈwɝːid|adj|lo âu|I am worried about the exam.|Tôi lo lắng về kỳ thi.;concerned;relaxed
😔|lonely|ˈloʊnli|adj|cô đơn|She feels lonely.|Cô ấy thấy cô đơn.;alone;sociable
🥳|celebrate|ˈselɪbreɪt|v|ăn mừng|We celebrate her birthday.|Chúng tôi mừng sinh nhật cô ấy.
😭|cry|kraɪ|v|khóc|The baby starts to cry.|Em bé bắt đầu khóc.;weep;laugh
😂|laugh|læf|v|cười|We laugh at the joke.|Chúng tôi cười trước câu đùa.;giggle;cry
🙏|hope|hoʊp|v|hy vọng|I hope you feel better.|Tôi hy vọng bạn khỏe hơn.;wish;despair
💭|dream|driːm|n|giấc mơ|I have a big dream.|Tôi có một ước mơ lớn.
🧘|relax|rɪˈlæks|v|thư giãn|Let us relax at home.|Hãy thư giãn ở nhà.;rest;work
🤞|luck|lʌk|n|may mắn|Good luck with your exam!|Chúc may mắn trong kỳ thi!
💬|opinion|əˈpɪnjən|n|ý kiến|What is your opinion?|Ý kiến của bạn là gì?
🤝|trust|trʌst|v|tin tưởng|I trust my best friend.|Tôi tin người bạn thân nhất.
🙇|sorry|ˈsɑːri|adj|xin lỗi, tiếc|I am sorry I am late.|Xin lỗi, tôi đến muộn.
💝|friendship|ˈfrendʃɪp|n|tình bạn|Friendship is precious.|Tình bạn thật quý giá.
👫|relationship|rɪˈleɪʃnʃɪp|n|mối quan hệ|They have a good relationship.|Họ có mối quan hệ tốt.
🤷|honest|ˈɑːnɪst|adj|trung thực|Please be honest.|Hãy trung thực.;truthful;dishonest
🧑‍🤝‍🧑|together|təˈɡeðɚ|adv|cùng nhau|Let us study together.|Chúng ta cùng học nhé.;jointly;alone
🧑|alone|əˈloʊn|adv|một mình|He lives alone.|Anh ấy sống một mình.
🤲|careful|ˈkerfl|adj|cẩn thận|Be careful on the road.|Hãy cẩn thận trên đường.;cautious;careless
🧐|serious|ˈsɪriəs|adj|nghiêm túc|He looks serious.|Anh ấy trông nghiêm túc.
🌟|special|ˈspeʃl|adj|đặc biệt|Today is a special day.|Hôm nay là một ngày đặc biệt.`),
    U('sport', 'Thể thao & giải trí', '⚽', '#5fd68a', 'park', 'Công viên thể thao', `⚽|football|ˈfʊtbɔːl|n|bóng đá|We play football after school.|Chúng tôi đá bóng sau giờ học.
🏀|basketball|ˈbæskɪtbɔːl|n|bóng rổ|He loves basketball.|Anh ấy yêu bóng rổ.
🎾|tennis|ˈtenɪs|n|quần vợt|She plays tennis on Sunday.|Cô ấy chơi quần vợt vào Chủ nhật.
🏸|badminton|ˈbædmɪntən|n|cầu lông|We play badminton in the park.|Chúng tôi chơi cầu lông ở công viên.
🏐|volleyball|ˈvɑːlibɔːl|n|bóng chuyền|Volleyball is a team sport.|Bóng chuyền là môn thể thao đồng đội.
🏊|swimming|ˈswɪmɪŋ|n|bơi lội|Swimming is good exercise.|Bơi lội là bài tập tốt.
🏃|running|ˈrʌnɪŋ|n|chạy bộ|I go running every morning.|Tôi chạy bộ mỗi sáng.
🚴|cycling|ˈsaɪklɪŋ|n|đạp xe|Cycling is fun.|Đạp xe rất vui.
🧘|yoga|ˈjoʊɡə|n|yoga|She does yoga at home.|Cô ấy tập yoga ở nhà.
🏋️|gym|dʒɪm|n|phòng tập|I go to the gym twice a week.|Tôi đến phòng tập hai lần một tuần.
🏆|winner|ˈwɪnɚ|n|người chiến thắng|Who is the winner?|Ai là người chiến thắng?
🥇|medal|ˈmedl|n|huy chương|She wins a gold medal.|Cô ấy giành huy chương vàng.
🏟️|match|mætʃ|n|trận đấu|The match starts at seven.|Trận đấu bắt đầu lúc bảy giờ.
🎽|player|ˈpleɪɚ|n|cầu thủ|He is a great player.|Anh ấy là cầu thủ giỏi.
👨‍🏫|coach|koʊtʃ|n|huấn luyện viên|The coach is strict.|Huấn luyện viên nghiêm khắc.
🥅|goal post|ˈɡoʊl poʊst|n|khung thành|The ball hits the goal post.|Quả bóng đập vào khung thành.
🎬|movie|ˈmuːvi|n|bộ phim|Let us watch a movie.|Hãy xem một bộ phim.
🍿|popcorn|ˈpɑːpkɔːrn|n|bỏ ngô|I want popcorn.|Tôi muốn bỏ ngô.
🎭|theater|ˈθiːətɚ|n|nhà hát|We go to the theater.|Chúng tôi đến nhà hát.
🎤|concert|ˈkɑːnsɚt|n|buổi hòa nhạc|The concert is tonight.|Buổi hòa nhạc diễn ra tối nay.
🎸|guitar|ɡɪˈtɑːr|n|đàn ghi-ta|He plays the guitar.|Anh ấy chơi ghi-ta.
🎹|piano|piˈænoʊ|n|đàn piano|She practices the piano.|Cô ấy tập piano.
🎼|song|sɔːŋ|n|bài hát|This is my favorite song.|Đây là bài hát tôi thích nhất.
💃|dance|dæns|v|nhảy múa|They dance at the party.|Họ nhảy ở bữa tiệc.
🎨|paint|peɪnt|v|vẽ tranh|I paint in my free time.|Tôi vẽ tranh lúc rảnh.
📷|photography|fəˈtɑːɡrəfi|n|nhiếp ảnh|Photography is my hobby.|Nhiếp ảnh là sở thích của tôi.
🎣|fishing|ˈfɪʃɪŋ|n|câu cá|My father likes fishing.|Bố tôi thích câu cá.
🥾|hiking|ˈhaɪkɪŋ|n|đi bộ đường dài|We go hiking on weekends.|Cuối tuần chúng tôi đi bộ đường dài.
🧗|climbing|ˈklaɪmɪŋ|n|leo núi|Climbing needs strength.|Leo núi cần sức mạnh.
♟️|chess|tʃes|n|cờ vua|He plays chess well.|Anh ấy chơi cờ vua giỏi.
🃏|card game|ˈkɑːrd ɡeɪm|n|trò chơi bài|We play a card game.|Chúng tôi chơi bài.
🧩|puzzle|ˈpʌzl|n|trò xếp hình|She finishes the puzzle.|Cô ấy hoàn thành trò xếp hình.
📚|hobby|ˈhɑːbi|n|sở thích|What is your hobby?|Sở thích của bạn là gì?
🎉|party|ˈpɑːrti|n|bữa tiệc|I am going to a party.|Tôi đi dự tiệc.
🎂|birthday|ˈbɝːθdeɪ|n|sinh nhật|Today is my birthday.|Hôm nay là sinh nhật tôi.
🎪|festival|ˈfestɪvl|n|lễ hội|The festival is in spring.|Lễ hội diễn ra vào mùa xuân.
🎆|fireworks|ˈfaɪɚwɝːks|n|pháo hoa|We watch the fireworks.|Chúng tôi xem pháo hoa.
🛶|team sport|ˈtiːm spɔːrt|n|môn thể thao đồng đội|Football is a team sport.|Bóng đá là môn thể thao đồng đội.
🏁|race|reɪs|n|cuộc đua|He wins the race.|Anh ấy thắng cuộc đua.
🥋|training|ˈtreɪnɪŋ|n|việc luyện tập|Training starts at six.|Buổi luyện tập bắt đầu lúc sáu giờ.`),
    U('verbs', 'Động từ thông dụng', '⚡', '#ff8a3d', 'home', 'Phòng khách', `🏃|run|rʌn|v|chạy|I run in the park.|Tôi chạy trong công viên.
🚶|walk|wɔːk|v|đi bộ|We walk to school.|Chúng tôi đi bộ đến trường.
🗣️|speak|spiːk|v|nói|Can you speak English?|Bạn nói được tiếng Anh không?
👂|listen|ˈlɪsn|v|lắng nghe|Listen to the teacher.|Hãy lắng nghe giáo viên.
👀|look|lʊk|v|nhìn|Look at the blackboard.|Hãy nhìn lên bảng.
📖|learn|lɝːn|v|học|I learn English every day.|Tôi học tiếng Anh mỗi ngày.
🤔|think|θɪŋk|v|nghĩ|I think it is correct.|Tôi nghĩ nó đúng.
🎁|give|ɡɪv|v|đưa, cho|Give me the book.|Đưa tôi quyển sách.
🤲|take|teɪk|v|lấy|Take a seat, please.|Mời bạn ngồi.
🛠️|make|meɪk|v|làm ra|She makes a cake.|Cô ấy làm một cái bánh.
🔧|fix|fɪks|v|sửa chữa|He fixes the bike.|Anh ấy sửa xe đạp.
🔓|open|ˈoʊpən|v|mở|Open the door, please.|Làm ơn mở cửa.;unlock;close
🔒|close|kloʊz|v|đóng|Close your book.|Hãy đóng sách lại.;shut;open
🧭|find|faɪnd|v|tìm thấy|I cannot find my keys.|Tôi không tìm thấy chìa khóa.
🤝|help|help|v|giúp đỡ|Can you help me?|Bạn giúp tôi được không?
🛒|buy|baɪ|v|mua|I buy fresh fruit.|Tôi mua trái cây tươi.;purchase;sell
🏷️|sell|sel|v|bán|They sell shoes here.|Họ bán giày ở đây.;trade;buy
💳|pay|peɪ|v|trả tiền|I pay by card.|Tôi trả bằng thẻ.
🧳|carry|ˈkæri|v|mang vác|He carries two bags.|Anh ấy xách hai cái túi.
🎒|bring|brɪŋ|v|mang đến|Bring your passport.|Hãy mang theo hộ chiếu.
🪑|sit|sɪt|v|ngồi|Please sit down.|Mời ngồi xuống.;seat;stand
🧍|stand|stænd|v|đứng|Stand up, please.|Xin hãy đứng lên.
🛌|wake up|weɪk ʌp|v|thức dậy|I wake up at six.|Tôi thức dậy lúc sáu giờ.
🍽️|cook|kʊk|v|nấu ăn|She cooks dinner.|Cô ấy nấu bữa tối.
🧼|wash|wɑːʃ|v|rửa|Wash your hands.|Hãy rửa tay.
🧹|clean up|kliːn ʌp|v|dọn dẹp|Clean up your room.|Hãy dọn phòng.
📞|ask|æsk|v|hỏi|Ask me anything.|Hãy hỏi tôi bất cứ điều gì.;inquire;answer
💬|answer|ˈænsɚ|v|trả lời|Answer the question.|Hãy trả lời câu hỏi.
🧠|know|noʊ|v|biết|I know the answer.|Tôi biết câu trả lời.
🤷|want|wɑːnt|v|muốn|I want some water.|Tôi muốn một ít nước.;wish;dislike
🙏|need|niːd|v|cần|We need more time.|Chúng tôi cần thêm thời gian.
❤️|like|laɪk|v|thích|I like this song.|Tôi thích bài hát này.;enjoy;dislike
🚗|drive|draɪv|v|lái xe|He drives to work.|Anh ấy lái xe đi làm.
✈️|fly|flaɪ|v|bay|Birds fly in the sky.|Chim bay trên trời.
🏊|swim|swɪm|v|bơi|I can swim.|Tôi biết bơi.
💃|jump|dʒʌmp|v|nhảy|The dog jumps over the fence.|Con chó nhảy qua hàng rào.
✍️|write|raɪt|v|viết|Write your name here.|Hãy viết tên bạn ở đây.
📚|read|riːd|v|đọc|I read every night.|Tôi đọc sách mỗi tối.
🎶|sing|sɪŋ|v|hát|She sings beautifully.|Cô ấy hát rất hay.
⏰|wait|weɪt|v|đợi|Wait for me, please.|Làm ơn đợi tôi.
🔁|try|traɪ|v|thử, cố gắng|Try again!|Hãy thử lại!
🏁|start|stɑːrt|v|bắt đầu|The class starts at nine.|Lớp học bắt đầu lúc chín giờ.;begin;finish
🛑|stop|stɑːp|v|dừng lại|Stop here, please.|Làm ơn dừng ở đây.;halt;start
🏆|win|wɪn|v|chiến thắng|Our team will win.|Đội của chúng tôi sẽ thắng.;triumph;lose
🎯|choose|tʃuːz|v|chọn|Choose one color.|Hãy chọn một màu.
🗓️|plan|plæn|v|lên kế hoạch|We plan a trip.|Chúng tôi lên kế hoạch cho chuyến đi.`),
    U('adj', 'Tính từ & trạng từ', '🎨', '#c58bff', 'campus', 'Sân trường', `📏|tall|tɔːl|adj|cao|My brother is tall.|Anh trai tôi cao.;high;short
📉|short|ʃɔːrt|adj|thấp, ngắn|The table is short.|Cái bàn thấp.;brief;tall
🐘|huge|hjuːdʒ|adj|khổng lồ|The elephant is huge.|Con voi khổng lồ.;enormous;tiny
🐜|tiny|ˈtaɪni|adj|rất nhỏ|A tiny ant is on the table.|Một con kiến nhỏ trên bàn.;little;huge
⚡|fast|fæst|adj|nhanh|The train is fast.|Tàu rất nhanh.;quick;slow
🐌|slow|sloʊ|adj|chậm|The turtle is slow.|Con rùa chậm.;sluggish;fast
💪|strong|strɔːŋ|adj|mạnh|He is very strong.|Anh ấy rất khỏe.;powerful;weak
🪶|light|laɪt|adj|nhẹ, sáng|This bag is light.|Chiếc túi này nhẹ.;bright;heavy
🏋️|heavy|ˈhevi|adj|nặng|The box is heavy.|Cái hộp nặng.;weighty;light
🌟|new|nuː|adj|mới|I have a new phone.|Tôi có điện thoại mới.;fresh;old
🕰️|old|oʊld|adj|già, cũ|This house is old.|Ngôi nhà này cũ.;ancient;young
🧒|young|jʌŋ|adj|trẻ|She is a young teacher.|Cô ấy là giáo viên trẻ.;youthful;old
🌸|beautiful|ˈbjuːtɪfl|adj|đẹp|The garden is beautiful.|Khu vườn rất đẹp.;lovely;ugly
🥶|cold|koʊld|adj|lạnh|The water is cold.|Nước lạnh.;chilly;hot
🔥|hot|hɑːt|adj|nóng|The soup is hot.|Súp nóng.;warm;cold
🍯|sweet|swiːt|adj|ngọt|The cake is sweet.|Bánh ngọt.;sugary;sour
🍋|sour|ˈsaʊɚ|adj|chua|The lemon is sour.|Quả chanh chua.
🧂|salty|ˈsɔːlti|adj|mặn|This soup is salty.|Món súp này mặn.
😋|delicious|dɪˈlɪʃəs|adj|ngon|The pizza is delicious.|Pizza rất ngon.;tasty;awful
🔇|quiet|ˈkwaɪət|adj|yên tĩnh|The library is quiet.|Thư viện yên tĩnh.;silent;noisy
🔊|noisy|ˈnɔɪzi|adj|ồn ào|The street is noisy.|Con phố ồn ào.;loud;quiet
💎|rich|rɪtʃ|adj|giàu|He is a rich man.|Ông ấy là người giàu.;wealthy;poor
🪙|poor|pʊr|adj|nghèo|The family is poor.|Gia đình nghèo.;needy;rich
🧩|easy|ˈiːzi|adj|dễ|This test is easy.|Bài kiểm tra này dễ.;simple;difficult
🧗|difficult|ˈdɪfɪkəlt|adj|khó|The question is difficult.|Câu hỏi này khó.;hard;easy
🌟|important|ɪmˈpɔːrtnt|adj|quan trọng|This meeting is important.|Cuộc họp này quan trọng.;vital;minor
⭐|famous|ˈfeɪməs|adj|nổi tiếng|He is a famous singer.|Anh ấy là ca sĩ nổi tiếng.;well-known;unknown
🚫|dangerous|ˈdeɪndʒərəs|adj|nguy hiểm|The road is dangerous.|Con đường nguy hiểm.;risky;safe
🛡️|safe|seɪf|adj|an toàn|This area is safe.|Khu vực này an toàn.;secure;dangerous
🌫️|dirty|ˈdɝːti|adj|bẩn|My shoes are dirty.|Giày tôi bẩn.;filthy;clean
🪫|empty|ˈempti|adj|trống rỗng|The glass is empty.|Cái ly trống.;vacant;full
🔋|full|fʊl|adj|đầy|The bus is full.|Xe buýt đầy người.;packed;empty
🌅|early|ˈɝːli|adv|sớm|I get up early.|Tôi dậy sớm.;soon;late
🌙|late|leɪt|adv|muộn|Do not be late.|Đừng đến muộn.;overdue;early
🔁|always|ˈɔːlweɪz|adv|luôn luôn|I always drink tea.|Tôi luôn uống trà.;constantly;never
🔂|usually|ˈjuːʒuəli|adv|thường|I usually walk to work.|Tôi thường đi bộ đi làm.
🔄|sometimes|ˈsʌmtaɪmz|adv|thỉnh thoảng|Sometimes we eat out.|Thỉnh thoảng chúng tôi ăn ngoài.
🚫|never|ˈnevɚ|adv|không bao giờ|I never eat meat.|Tôi không bao giờ ăn thịt.;not ever;always
🧐|really|ˈriːəli|adv|thật sự|I really like it.|Tôi thật sự thích nó.
🤏|almost|ˈɔːlmoust|adv|gần như|We are almost there.|Chúng ta gần đến nơi rồi.
✔️|already|ɔːlˈredi|adv|đã rồi|I have already eaten.|Tôi đã ăn rồi.
⏳|still|stɪl|adv|vẫn còn|It is still raining.|Trời vẫn còn mưa.
🔜|soon|suːn|adv|sớm thôi|See you soon!|Hẹn sớm gặp lại!
🏠|nearby|ˌnɪrˈbaɪ|adv|gần đây|Is there a bank nearby?|Gần đây có ngân hàng không?
🌐|everywhere|ˈevriwer|adv|khắp nơi|People smile everywhere.|Mọi nơi đều có người cười.`)
  ];
  const norm = s => String(s || '').trim();
  const UNIVERSES = DEF.map(u => ({ id: u.id, name: u.name, icon: u.icon, color: u.color, room: u.room, spaceVi: u.spaceVi, words: u.raw.split('\n').map(l => l.trim()).filter(Boolean).map((l, i) => { const p = l.split('|'); let tail = (p[6] || '').split(';'); const exVi = tail.shift(); const syn = tail[0] ? tail[0].split(',') : null, ant = tail[1] ? tail[1].split(',') : null; return { id: 'u-' + u.id + '-' + i, pic: norm(p[0]), w: norm(p[1]), ipa: '/' + norm(p[2]) + '/', pos: norm(p[3]), vi: norm(p[4]), ex: norm(p[5]), exVi: norm(exVi), syn, ant, topic: u.name, uni: u.id }; }) }));
  EV.UNIVERSES = UNIVERSES; EV.ALLWORDS = UNIVERSES.reduce((a, u) => a.concat(u.words), []);
})();
