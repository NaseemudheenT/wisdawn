/**
 * The Wisdawn library: classic books, retold in graded English for learners.
 * Every original is in the public domain; these retellings are our own words,
 * written to each CEFR level so learners can read a real book from start to end.
 */

export type BookChapter = { title: string; paragraphs: string[] };
export type Book = {
  id: string;
  title: string;
  author: string;
  year: number;
  level: "A1" | "A2" | "B1" | "Mine";
  blurb: string;
  cover: { from: string; to: string; ink: string; motif: "rose" | "rabbit" | "lion" | "pipe" | "lantern" | "ship" | "tiger" | "teacup" | "road" | "swan" | "arrow" | "comb" | "ghost" };
  chapters: BookChapter[];
};

export const books: Book[] = [
  {
    id: "aesops-fables",
    title: "Aesop's Fables",
    author: "Aesop",
    year: -550,
    level: "A1",
    blurb: "Five short animal stories, each with a lesson for life. Perfect for your first real book.",
    cover: { from: "#1f6f4a", to: "#0e3f2b", ink: "#f4d27a", motif: "lion" },
    chapters: [
      {
        title: "The Tortoise and the Hare",
        paragraphs: [
          "A hare lives in a green field. He is very fast, and he is very proud. Every day he laughs at the tortoise. “You are so slow!” he says.",
          "One day the tortoise says, “Let’s have a race.” All the animals come to watch. The fox is the judge.",
          "The race starts. The hare runs very fast. Soon the tortoise is far behind. The hare stops under a tree. “I have lots of time,” he thinks. “I can sleep for a minute.”",
          "The tortoise walks and walks. He is slow, but he never stops. He walks past the tree. The hare is asleep.",
          "The hare wakes up. The sun is low in the sky. He runs to the finish, but it is too late. The tortoise is there, and all the animals are cheering.",
          "Slow and steady wins the race.",
        ],
      },
      {
        title: "The Lion and the Mouse",
        paragraphs: [
          "A big lion is asleep in the sun. A little mouse runs over his nose. The lion wakes up and catches the mouse in his paw.",
          "“Please don’t eat me!” says the mouse. “Let me go, and one day I can help you.” The lion laughs. “You? Help me? You are very small.” But he opens his paw, and the mouse runs away.",
          "A few days later, some hunters catch the lion in a big net. He can’t move. He roars and roars.",
          "The little mouse hears him. She runs to the net and bites the ropes, one by one. Soon there is a big hole, and the lion is free.",
          "“Thank you, my friend,” says the lion. “Now I know. A small friend can be a great friend.”",
        ],
      },
      {
        title: "The Boy Who Cried Wolf",
        paragraphs: [
          "A boy looks after sheep on a hill near a village. The days are long and quiet, and he is bored.",
          "One morning he shouts, “Wolf! Wolf! Help!” The people in the village run up the hill. But there is no wolf. The boy laughs. The people are angry and go home.",
          "The next day he does it again. “Wolf! Wolf!” The people run up the hill again. Again there is no wolf, and again the boy laughs.",
          "Then one evening a real wolf comes out of the trees. The boy is very scared. “Wolf! Wolf! Please help!” he shouts. But nobody comes. “He is joking again,” they say.",
          "Nobody believes a liar, even when he tells the truth.",
        ],
      },
      {
        title: "The Fox and the Grapes",
        paragraphs: [
          "It is a hot summer day. A hungry fox walks into a garden. Above him, on a high wall, there are some big purple grapes.",
          "“Mmm, those grapes look sweet,” he says. He jumps, but he can’t reach them. He jumps again, higher. He still can’t reach them.",
          "He tries again and again. Soon he is tired and hot. At last he stops and walks away.",
          "“I don’t want them,” he says. “They are not ready. They are sour.”",
          "It is easy to say we don’t want the things we can’t have.",
        ],
      },
      {
        title: "The Ant and the Grasshopper",
        paragraphs: [
          "In summer, the grasshopper sings and dances all day. The ant works all day. She carries food to her home, again and again.",
          "“Come and play with me!” says the grasshopper. “I can’t,” says the ant. “I am getting food for the winter. You should do it too.” The grasshopper laughs. “Winter is a long way away!”",
          "Then winter comes. It is cold, and there is snow everywhere. The grasshopper has no food. He is hungry and very cold.",
          "The ant is warm in her home, with lots of food. The grasshopper knocks on her door. She gives him a little food, and says, “Next summer, work first and play later.”",
          "Today’s work is tomorrow’s food.",
        ],
      },
    ],
  },
  {
    id: "alice-in-wonderland",
    title: "Alice in Wonderland",
    author: "Lewis Carroll",
    year: 1865,
    level: "A2",
    blurb: "A girl follows a white rabbit down a hole and finds a world where nothing makes sense.",
    cover: { from: "#2a4fb8", to: "#16276b", ink: "#ffe08a", motif: "rabbit" },
    chapters: [
      {
        title: "Down the Rabbit Hole",
        paragraphs: [
          "Alice was sitting by the river with her sister on a warm afternoon. Her sister was reading a book with no pictures, and Alice was very bored.",
          "Suddenly a white rabbit with pink eyes ran past her. That was not strange. But then the rabbit took a watch out of his pocket and said, “Oh dear! Oh dear! I’m going to be late!”",
          "Alice jumped up. She had never seen a rabbit with a pocket or a watch. She ran after him across the field and saw him go down a large rabbit hole under a tree.",
          "Alice went in after him. The hole went straight down, like a very deep well, and Alice fell, and fell, and fell. She fell so slowly that she had time to look around. The walls were full of cupboards and shelves, with maps and pictures.",
          "“I wonder if I’ll fall right through the Earth,” she thought. Then, thump! She landed on a pile of dry leaves. She was not hurt at all.",
        ],
      },
      {
        title: "The Little Door",
        paragraphs: [
          "Alice was in a long hall with many doors, but every door was locked. On a glass table she found a tiny golden key. It opened a very small door, only about forty centimetres high.",
          "Through the door she could see the most beautiful garden, full of bright flowers and cool fountains. But she was much too big to go through.",
          "Back on the table there was now a little bottle. On it were the words DRINK ME. Alice checked that it did not say “poison”, and then she drank it. It tasted of cherry tart, custard, pineapple and hot buttered toast.",
          "“What a strange feeling!” said Alice. She was getting smaller and smaller, until she was only twenty-five centimetres tall. Now she could go through the little door! But, oh dear, she had left the golden key on the table, and now she could not reach it.",
        ],
      },
      {
        title: "Advice from a Caterpillar",
        paragraphs: [
          "Later, Alice found a large mushroom. On the top sat a big blue caterpillar. He was smoking a long pipe and looking at her in silence.",
          "“Who are you?” asked the Caterpillar slowly. “I… I hardly know, sir,” said Alice. “I knew who I was this morning, but I’ve changed so many times since then.”",
          "“Explain yourself!” said the Caterpillar. “I can’t explain myself,” said Alice, “because I’m not myself, you see.” “I don’t see,” said the Caterpillar.",
          "At last he got down from the mushroom and crawled into the grass. As he went, he said, “One side will make you grow taller, and the other side will make you grow shorter.” Alice broke off a piece from each side and held them carefully, one in each hand.",
        ],
      },
      {
        title: "A Mad Tea Party",
        paragraphs: [
          "Under a tree there was a long table set for tea. The March Hare and the Hatter were having tea, and a Dormouse was asleep between them. “No room! No room!” they cried when they saw Alice. “There’s plenty of room!” said Alice, and she sat down in a big armchair.",
          "“Why is a raven like a writing desk?” asked the Hatter. “Oh, I love riddles,” said Alice. “I think I can answer that.” But after some time she gave up. “What’s the answer?” “I haven’t the slightest idea,” said the Hatter.",
          "The Hatter explained that it was always six o’clock at their table. “It’s always tea time, and we never have time to wash the cups.”",
          "“That’s the silliest tea party I’ve ever been to!” said Alice, and she walked away into the wood. Soon she found a tree with a door in it, and through the door was, at last, the beautiful garden.",
        ],
      },
    ],
  },
  {
    id: "the-happy-prince",
    title: "The Happy Prince",
    author: "Oscar Wilde",
    year: 1888,
    level: "A2",
    blurb: "A golden statue and a little swallow help the poor people of their city, one gift at a time.",
    cover: { from: "#b8862a", to: "#6b4410", ink: "#fff4d6", motif: "rose" },
    chapters: [
      {
        title: "The Statue",
        paragraphs: [
          "High above the city, on a tall column, stood the statue of the Happy Prince. He was covered in thin leaves of gold. His eyes were two bright blue sapphires, and a large red ruby shone on his sword.",
          "Everybody loved him. “He is as beautiful as a weathercock,” said one of the town councillors. “He looks just like an angel,” said the children.",
          "One night a little swallow flew over the city. His friends had left for Egypt six weeks earlier, but he had stayed behind. Now he was on his way south. “Where shall I sleep?” he said. Then he saw the statue. “I’ll stay there. It’s a fine place with plenty of fresh air.”",
          "He landed between the Prince’s feet. But just as he was going to sleep, a large drop of water fell on him. Then another. It wasn’t raining. The swallow looked up. The eyes of the Happy Prince were full of tears.",
        ],
      },
      {
        title: "The Ruby",
        paragraphs: [
          "“Who are you?” asked the swallow. “I am the Happy Prince.” “Then why are you crying?”",
          "“When I was alive,” said the statue, “I lived in a palace where sadness could not enter. I was happy, if pleasure is happiness. Now I stand up here and I can see all the sadness of my city. My heart is made of lead, but I cannot stop crying.”",
          "“Far away, in a little street, there is a poor house. A woman is sitting at a table, sewing. Her little boy is ill in bed and asks for oranges, but she has only river water to give him. Swallow, little swallow, will you take her the ruby from my sword?”",
          "The swallow wanted to fly to Egypt. But the Prince looked so sad. “It is very cold here,” he said, “but I will stay with you for one night.” He took the great ruby and flew over the roofs to the poor house. The woman was asleep. He put the ruby on the table and fanned the boy’s hot face with his wings. “How cool I feel,” said the boy. “I must be getting better.”",
        ],
      },
      {
        title: "The Sapphires",
        paragraphs: [
          "The next night the swallow said goodbye. But the Prince said, “Swallow, little swallow, stay with me one night longer. In a cold room under a roof there is a young writer. He is trying to finish a play, but he is too hungry and too cold to write.”",
          "“I have no ruby now,” said the Prince. “My eyes are all that I have left. Take one of them to him.” “Dear Prince,” said the swallow, “I cannot do that,” and he began to cry. But the Prince asked again, so he did it. The young man found the beautiful sapphire on his desk. “Someone likes my work,” he said, and his face shone.",
          "Then there was a little match girl in the square below. Her matches had fallen in the water, and she was afraid to go home. “Take my other eye,” said the Prince. “But then you will be blind,” said the swallow. “Do as I ask,” said the Prince. The girl took the bright stone and ran home laughing.",
          "“Now you are blind,” said the swallow, “so I will stay with you always.”",
        ],
      },
      {
        title: "The Gold and the Snow",
        paragraphs: [
          "Every day the swallow flew over the city and told the Prince what he saw: rich people in their beautiful houses, and poor people at their gates. “I am covered with fine gold,” said the Prince. “Take it off, leaf by leaf, and give it to the poor.” Leaf after leaf, the swallow did. The children’s faces grew rosier, and they laughed and played in the street.",
          "Then the snow came, and the frost. The poor little swallow grew colder and colder, but he loved the Prince too much to leave. At last he knew that he was going to die. He flew up to the Prince’s shoulder. “Goodbye, dear Prince,” he said. “May I kiss your hand?”",
          "“I am glad that you are going to Egypt at last,” said the Prince. “But kiss me on the lips, because I love you.” The swallow kissed him and fell down dead at his feet. At that moment there was a strange crack inside the statue. The lead heart had broken in two.",
          "Later, an angel was asked to bring the two most precious things in the city to heaven. The angel brought the broken lead heart and the little dead bird. “You have chosen well,” was the answer. “In my garden of paradise this little bird shall sing for ever, and the Happy Prince shall praise me.”",
        ],
      },
    ],
  },
  {
    id: "the-red-headed-league",
    title: "The Red-Headed League",
    author: "Arthur Conan Doyle",
    year: 1891,
    level: "B1",
    blurb: "A pawnbroker is paid to copy an encyclopaedia by hand. Sherlock Holmes knows something is wrong.",
    cover: { from: "#7a1f22", to: "#3a0d10", ink: "#f2dcb0", motif: "pipe" },
    chapters: [
      {
        title: "A Strange Advertisement",
        paragraphs: [
          "One autumn morning, Dr Watson called at 221B Baker Street and found Sherlock Holmes talking to a large, elderly gentleman with bright red hair. His name was Mr Jabez Wilson, and he owned a small pawnbroker’s shop near the City of London.",
          "Mr Wilson handed Holmes a newspaper. An advertisement offered four pounds a week to any red-headed man who joined a society called the Red-Headed League. The work, it said, was purely nominal: easy work for very good money.",
          "Wilson explained that his young assistant, Vincent Spaulding, had shown him the advertisement. Spaulding was a clever man who worked for half the usual wage, and who spent a lot of time in the cellar developing photographs.",
          "“You will find him a remarkable assistant,” said Holmes thoughtfully. “Go on with your very interesting story.”",
        ],
      },
      {
        title: "Copying the Encyclopaedia",
        paragraphs: [
          "At the League’s office in Fleet Street, hundreds of red-haired men were waiting. Yet, to Wilson’s surprise, the manager, Mr Duncan Ross, chose him almost at once. He even pulled Wilson’s hair hard to make sure that it was real.",
          "The job was simple. Every day from ten until two, Wilson had to sit in the office and copy the Encyclopaedia Britannica by hand. He must never leave the building during those hours, or he would lose the position.",
          "For eight weeks he copied articles about abbots, archery, armour and architecture, and every Saturday he received four golden sovereigns. He was quite pleased with the arrangement.",
          "Then, that very morning, he had found the office door locked. On it was a small card: THE RED-HEADED LEAGUE IS DISSOLVED. Nobody in the building had ever heard of Mr Duncan Ross.",
        ],
      },
      {
        title: "Holmes Investigates",
        paragraphs: [
          "When Wilson had gone, Holmes sat in silence for a long time, smoking his pipe. “It is quite a three-pipe problem,” he told Watson.",
          "That afternoon the two men went to Saxe-Coburg Square, where Wilson’s shop was. Holmes beat hard on the pavement with his walking stick in front of the shop. Then he knocked on the door and asked the assistant for directions. Watson noticed that Holmes looked carefully at the knees of the young man’s trousers.",
          "Afterwards they walked round the corner into a busy street full of fine shops and offices. Holmes studied the buildings: a tobacconist, a newspaper shop, a restaurant, and the City and Suburban Bank, which stood directly behind Wilson’s shop.",
          "“A considerable crime is being planned,” said Holmes quietly. “I think we shall be in time to stop it. Tonight, Watson, I shall want your help. And bring your revolver.”",
        ],
      },
      {
        title: "In the Bank Cellar",
        paragraphs: [
          "That night, Holmes, Watson, a police inspector and the bank manager waited in total darkness in the bank’s cellar, among boxes full of French gold. Nobody spoke. Minutes became hours.",
          "Suddenly a line of light appeared between the stones of the floor. A stone turned over, and a pale face looked up from the hole. It was the assistant, Vincent Spaulding, whose real name was John Clay, one of the most dangerous criminals in London. In a second, Holmes had him by the collar.",
          "Later, Holmes explained. The assistant had seen that his employer had red hair. With a friend, he had invented the League to keep Wilson out of his own shop for four hours every day. In those hours, Clay dug a tunnel from Wilson’s cellar to the bank. The worn knees of his trousers had told Holmes everything.",
          "“You reasoned it out beautifully,” said Watson. “It saved me from boredom,” answered Holmes with a yawn. “My life is spent in one long effort to escape from the ordinary.”",
        ],
      },
    ],
  },
  {
    id: "a-christmas-carol",
    title: "A Christmas Carol",
    author: "Charles Dickens",
    year: 1843,
    level: "B1",
    blurb: "On Christmas Eve, a cold and greedy old man is visited by three spirits who change his life.",
    cover: { from: "#1d4a7a", to: "#0b1f3a", ink: "#ffe7b0", motif: "lantern" },
    chapters: [
      {
        title: "Marley's Ghost",
        paragraphs: [
          "Ebenezer Scrooge was a rich old businessman in London, and he was as hard and cold as stone. He never gave money to anyone, and he paid his clerk, Bob Cratchit, so little that the poor man’s family hardly had enough to eat.",
          "On Christmas Eve, Scrooge’s cheerful nephew came to invite him to Christmas dinner. “Bah! Humbug!” said Scrooge. When two gentlemen asked him for money for the poor, he sent them away. “Are there no prisons?” he asked.",
          "That night, alone in his dark house, Scrooge saw a face in the knocker on his door. It was the face of Jacob Marley, his business partner, who had died seven years before. Later, Marley’s ghost appeared in his room, wrapped in a heavy chain of cash boxes, keys and locks.",
          "“I wear the chain I made in life,” said the ghost. “You are making one too, Ebenezer, and it is even longer. Three spirits will visit you. Listen to them, or you will end as I have.”",
        ],
      },
      {
        title: "The Ghost of Christmas Past",
        paragraphs: [
          "At one o’clock, a strange figure appeared by Scrooge’s bed. It was like a child and an old man at the same time, and a bright light shone from its head. “I am the Ghost of Christmas Past,” it said. “Your past.”",
          "Together they flew through the night to the countryside where Scrooge grew up. He saw himself as a lonely boy, reading in an empty school while the other children went home for Christmas. Tears ran down the old man’s face.",
          "Then he saw his first employer, kind old Mr Fezziwig, who gave a wonderful Christmas party for his workers, with music, dancing and food. “He made us so happy,” said Scrooge, “and it cost him so little.”",
          "Finally he saw a young woman he had once loved. She was crying. “You love money more than me,” she told the young Scrooge, and she gave him back his ring. “Spirit,” said Scrooge, “show me no more!”",
        ],
      },
      {
        title: "The Ghost of Christmas Present",
        paragraphs: [
          "The second spirit was a cheerful giant in a green robe, sitting on a mountain of food: turkeys, puddings, cakes, oranges and bowls of hot punch. “Come in and know me better, man!” he laughed.",
          "He took Scrooge to Bob Cratchit’s tiny house. The family had very little, but they were full of love. They shared a small goose and a little pudding, and they drank a toast to Mr Scrooge, even though he did not deserve it.",
          "Scrooge watched the youngest son, Tiny Tim, a small boy who walked with a crutch. “God bless us, every one!” said Tiny Tim. “Spirit,” asked Scrooge, “tell me if Tiny Tim will live.”",
          "“I see an empty seat by the fire,” said the Ghost, “and a crutch without an owner. If these shadows do not change, the child will die.” Scrooge hung his head in shame.",
        ],
      },
      {
        title: "The Last Spirit, and Christmas Morning",
        paragraphs: [
          "The last spirit wore a black cloak and never spoke. It only pointed. It showed Scrooge businessmen joking about a dead man whom nobody missed, and the Cratchit family, quiet and sad, with an empty little chair by the fire.",
          "Then it led him to a cold, forgotten grave. On the stone was a name: EBENEZER SCROOGE. “No, Spirit! I am not the man I was!” he cried. “I will honour Christmas in my heart and try to keep it all the year.”",
          "Scrooge woke up in his own bed. The sun was shining and church bells were ringing. It was Christmas morning! He laughed for the first time in years. He sent the largest turkey in the shop to the Cratchits, gave money to the poor, and went to dinner at his nephew’s house.",
          "The next day he raised Bob Cratchit’s salary, and he became a second father to Tiny Tim, who did not die. People said that no man knew how to keep Christmas better. And so, as Tiny Tim said, God bless us, every one!",
        ],
      },
    ],
  },
  {
    id: "the-jungle-book",
    title: "The Jungle Book",
    author: "Rudyard Kipling",
    year: 1894,
    level: "A1",
    blurb: "A baby boy is raised by wolves in an Indian jungle, with a bear and a panther as his teachers.",
    cover: { from: "#1f5a32", to: "#0c2a17", ink: "#f4dfa0", motif: "tiger" },
    chapters: [
      {
        title: "The Boy and the Wolves",
        paragraphs: [
          "One warm night in the jungle, a small baby walked into a wolf’s cave. He had no clothes and no family. He laughed and pushed his little body against the baby wolves.",
          "“He is not afraid,” said Mother Wolf. “I will keep him. His name is Mowgli, the little frog.” Outside the cave, Shere Khan the tiger was angry. He wanted the boy for his dinner.",
          "The wolves met on the Council Rock. Baloo the bear said, “I will teach him.” Bagheera the black panther gave a bull to the wolves, and so Mowgli became a member of the pack.",
        ],
      },
      {
        title: "Baloo’s Lessons",
        paragraphs: [
          "Baloo was big, brown and kind. Every day he taught Mowgli the Law of the Jungle: the words for the birds, the words for the snakes, and the words for the hunting animals.",
          "“We are of one blood, you and I,” Mowgli said to Kaa, the great snake. Kaa liked the boy and later saved him from the noisy monkeys who carried him away to their old city.",
          "Mowgli learned to climb, to swim and to listen. He was a man’s child, but in his heart he was a wolf.",
        ],
      },
      {
        title: "The Red Flower",
        paragraphs: [
          "When Mowgli was older, Bagheera said, “Shere Khan wants to kill you. Go to the village and bring back the Red Flower.” The Red Flower was fire, and every animal was afraid of it.",
          "At the Council Rock, Shere Khan laughed at the boy. Mowgli held up a burning branch. The tiger ran away, and the wolves were quiet.",
          "Mowgli cried for the first time. “These are tears,” said Bagheera softly. “Now you are a man. One day you will go to the men, but the jungle will always be your home.”",
        ],
      },
    ],
  },
  {
    id: "the-wizard-of-oz",
    title: "The Wonderful Wizard of Oz",
    author: "L. Frank Baum",
    year: 1900,
    level: "A2",
    blurb: "A storm carries Dorothy to a magic land, and she follows a yellow road to find her way home.",
    cover: { from: "#0f6b5a", to: "#08352d", ink: "#ffe58a", motif: "road" },
    chapters: [
      {
        title: "The Storm",
        paragraphs: [
          "Dorothy lived on a grey farm in Kansas with Uncle Henry, Aunt Em and her little black dog, Toto. One afternoon a great wind came across the flat land, and the whole house rose into the sky with Dorothy and Toto inside.",
          "When the house came down, it landed in a beautiful country full of flowers. It also landed on a wicked witch. The little people of the land, the Munchkins, were free, and they thanked Dorothy with happy songs.",
          "“I just want to go home,” said Dorothy. “Then follow the yellow brick road to the Emerald City,” said the Good Witch of the North. “The Great Wizard of Oz can help you.” She gave Dorothy a pair of silver shoes.",
        ],
      },
      {
        title: "Three Friends",
        paragraphs: [
          "On the road Dorothy met a Scarecrow who wanted a brain, a Tin Woodman who wanted a heart, and a Cowardly Lion who wanted courage. “Come with me,” she said. “Perhaps the Wizard can help us all.”",
          "The journey was long. They crossed deep rivers and dark forests. The Scarecrow had many clever ideas, the Tin Woodman cried when he hurt a small beetle, and the Lion was brave every time his friends needed him.",
          "At last they saw the Emerald City, shining green above the trees.",
        ],
      },
      {
        title: "There Is No Place Like Home",
        paragraphs: [
          "The Wizard was only an ordinary man from Kansas, but he was wise. “You already have what you wanted,” he told the three friends. “You only needed to believe it.”",
          "Glinda, the Good Witch of the South, told Dorothy the secret of the silver shoes. “Knock your heels together three times and say where you want to go.”",
          "Dorothy hugged her friends goodbye. She knocked her heels together. “Take me home to Aunt Em!” In a moment she was standing on the grey Kansas grass, and Aunt Em was running to her with open arms.",
        ],
      },
    ],
  },
  {
    id: "treasure-island",
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    year: 1883,
    level: "B1",
    blurb: "A boy finds a pirate’s map and sails to a far island, where gold, danger and a one-legged cook are waiting.",
    cover: { from: "#7a3d12", to: "#3a1a06", ink: "#ffe2a6", motif: "ship" },
    chapters: [
      {
        title: "The Old Sea Captain",
        paragraphs: [
          "Jim Hawkins helped his mother run the Admiral Benbow, a small inn by the sea. One day an old sailor with a scar on his face arrived with a heavy sea chest. He paid Jim a coin every month to watch for a seafaring man with one leg.",
          "The captain drank too much rum and sang loud pirate songs. When strangers came looking for him, he grew afraid, and soon he died. In his chest Jim found an oilskin packet. Inside was a map of an island with three red crosses.",
          "“This is Captain Flint’s treasure,” said Doctor Livesey. Squire Trelawney was excited at once. “We will buy a ship and sail to the island,” he said, “and young Jim shall be our cabin boy.”",
        ],
      },
      {
        title: "Long John Silver",
        paragraphs: [
          "The ship was called the Hispaniola, and the cook was a cheerful man with one leg and a parrot called Captain Flint. His name was Long John Silver, and everyone liked him, especially Jim.",
          "One night Jim climbed into a barrel of apples and heard Silver talking quietly to the young sailors. He was a pirate, and so were half of the crew. When they found the treasure, they planned to kill the captain and his friends.",
          "Jim told the captain everything. When the ship reached the island, the honest men left the ship and hid in an old wooden fort, and the battle for the treasure began.",
        ],
      },
      {
        title: "The Treasure",
        paragraphs: [
          "On the island Jim met Ben Gunn, a wild-looking sailor who had lived there alone for three years. Ben laughed when he heard about the map. He had found Flint’s gold long ago and carried it to his cave.",
          "When the pirates finally dug under the three crosses, they found only an empty hole. While they shouted at Silver, the doctor and his friends attacked, and the pirates ran away into the trees.",
          "The friends loaded the gold onto the Hispaniola and sailed home. In a port on the way, Long John Silver slipped away with a small bag of coins. Jim never saw him again, but for years he dreamed of the sea and heard the parrot crying, “Pieces of eight!”",
        ],
      },
    ],
  },
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    level: "B1",
    blurb: "A clever young woman and a proud rich man dislike each other at first sight. First impressions can be wrong.",
    cover: { from: "#6a1f3a", to: "#2e0b1a", ink: "#f6dca8", motif: "teacup" },
    chapters: [
      {
        title: "A Single Man with a Fortune",
        paragraphs: [
          "Mrs Bennet had five daughters and only one wish: to see them married. So when a rich young man, Mr Bingley, rented the great house at Netherfield, she was delighted.",
          "At the local dance Mr Bingley was friendly to everyone and danced twice with Jane, the eldest and kindest Bennet sister. His friend Mr Darcy was even richer, but he was cold and proud.",
          "Elizabeth, the second sister, heard Darcy say that she was “not handsome enough” to dance with. She laughed about it with her friends, but she did not forget it.",
        ],
      },
      {
        title: "A Proposal",
        paragraphs: [
          "Elizabeth met Darcy again and again, and slowly he began to admire her bright eyes and quick mind. She still believed he was arrogant. She also believed a charming officer, Mr Wickham, who told her that Darcy had treated him badly.",
          "One spring day Darcy surprised her. “In vain I have struggled,” he said. “I admire and love you.” But he spoke of her family as if they were far below him.",
          "Elizabeth refused him angrily. The next day he gave her a letter. It explained that Wickham had lied, and that Darcy had separated Jane and Bingley because he thought Jane did not care for his friend.",
        ],
      },
      {
        title: "Second Impressions",
        paragraphs: [
          "Elizabeth read the letter many times. “Till this moment,” she thought, “I never knew myself.” She had judged too quickly, and her pride had been hurt.",
          "When her youngest sister ran away with Wickham, Darcy quietly found the couple and paid for their wedding to save the Bennet family’s good name. He did not want Elizabeth to know.",
          "But she found out. When Darcy asked her a second time, her answer was very different. Jane married Bingley, Elizabeth married Darcy, and Mrs Bennet was the happiest mother in England.",
        ],
      },
    ],
  },
  {
    id: "the-ugly-duckling",
    title: "The Ugly Duckling",
    author: "Hans Christian Andersen",
    year: 1843,
    level: "A1",
    blurb: "A little bird who looks different finds out who he really is.",
    cover: { from: "#2f7fa8", to: "#123d5c", ink: "#fff6dc", motif: "swan" },
    chapters: [
      {
        title: "A Different Egg",
        paragraphs: [
          "It is summer. A mother duck sits on her eggs by the river. She waits and waits.",
          "Crack! Crack! The little ducklings come out. They are small and yellow. They are very pretty.",
          "But one egg is big. It does not open. Then, at last, crack! Out comes a big grey duckling.",
          "“Oh dear,” says the mother duck. “You are not like the others.”",
        ],
      },
      {
        title: "Alone",
        paragraphs: [
          "The other ducks laugh at the grey duckling. “You are ugly!” they say. The hens chase him. The cat looks at him and walks away.",
          "The duckling is very sad. One morning he runs away. He swims on a big lake. He is alone.",
          "Autumn comes, and then winter. The lake is cold. The duckling is hungry and tired, but he does not stop.",
        ],
      },
      {
        title: "The Beautiful Birds",
        paragraphs: [
          "One day in spring, the duckling sees three beautiful white birds on the water. They have long, elegant necks.",
          "“They are so beautiful,” he thinks. “They will not like me.” He swims to them slowly.",
          "He looks down into the water. He sees a bird with white feathers and a long neck. It is not a grey duckling. It is a swan. It is him!",
          "The swans say, “Welcome, brother.” The children by the lake shout, “Look at the new swan! He is the most beautiful of all.”",
          "The swan is very happy, but he is not proud. He remembers how it feels to be different, and he is kind to everyone.",
        ],
      },
    ],
  },
  {
    id: "robin-hood",
    title: "Robin Hood",
    author: "English legend",
    year: 1450,
    level: "A2",
    blurb: "An outlaw in Sherwood Forest takes from the rich and gives to the poor.",
    cover: { from: "#2e6b2f", to: "#122e14", ink: "#f2e3a8", motif: "arrow" },
    chapters: [
      {
        title: "The Outlaw of Sherwood",
        paragraphs: [
          "Long ago, the Sheriff of Nottingham was a cruel man. He took money from poor families, and they were often hungry.",
          "Robin Hood lived in Sherwood Forest with his friends, the Merry Men. They wore green clothes, and they were the best archers in England.",
          "Robin had one rule: take from the rich, and give to the poor. Rich travellers were afraid of the forest. Poor people were happy to see him.",
        ],
      },
      {
        title: "Little John",
        paragraphs: [
          "One day Robin came to a narrow bridge over a river. A very tall man stood on the other side. Neither of them wanted to wait.",
          "“Let me pass,” said Robin. “No, you let me pass,” said the tall man. So they fought with long wooden sticks.",
          "Splash! Robin fell into the river. He came up laughing. “You are strong and brave,” he said. “Will you join us?”",
          "The tall man’s name was John Little. The Merry Men laughed and called him Little John, and he became Robin’s best friend.",
        ],
      },
      {
        title: "The Golden Arrow",
        paragraphs: [
          "The Sheriff wanted to catch Robin. He had an idea. “There will be an archery contest,” he said. “The prize is a golden arrow.”",
          "Robin knew it was a trap, but he could not say no. He went to Nottingham in an old brown coat, with a hood over his face.",
          "Every archer shot at the target. Then the stranger in the brown coat stood up. His first arrow hit the centre. His second arrow split the first one in two.",
          "The Sheriff gave him the golden arrow. The stranger smiled, pulled back his hood and ran. “That was Robin Hood!” shouted the Sheriff, but Robin was already back in the green forest.",
        ],
      },
    ],
  },
  {
    id: "the-gift-of-the-magi",
    title: "The Gift of the Magi",
    author: "O. Henry",
    year: 1905,
    level: "B1",
    blurb: "A young couple with very little money each give up their greatest treasure.",
    cover: { from: "#6b2f6f", to: "#2a1035", ink: "#ffe3a3", motif: "comb" },
    chapters: [
      {
        title: "One Dollar and Eighty-Seven Cents",
        paragraphs: [
          "One dollar and eighty-seven cents. That was all the money Della had, and tomorrow was Christmas Day. She had saved it slowly, a few cents at a time, from the shopping.",
          "Della and her husband, Jim, lived in a small, cheap flat in New York. They did not have much, but they had two treasures.",
          "One was Jim’s gold watch, which had belonged to his father and his grandfather. The other was Della’s hair. It was long, brown and shining, and it fell below her knees like a waterfall.",
        ],
      },
      {
        title: "Della’s Decision",
        paragraphs: [
          "Della looked in the mirror for a long time. Then she put on her old brown coat and hurried out into the street.",
          "She stopped at a shop with a sign: “Madame Sofronie. Hair of all kinds.” “Will you buy my hair?” Della asked. The woman lifted it in her hands. “Twenty dollars,” she said.",
          "For the next two hours Della searched every shop for Jim’s present. At last she found it: a simple, elegant chain for his gold watch. It cost twenty-one dollars. She went home with eighty-seven cents.",
        ],
      },
      {
        title: "The Presents",
        paragraphs: [
          "At seven o’clock Jim came home. He stopped at the door and stared at Della’s short hair. He did not look angry. He looked strange, as if he could not understand.",
          "“Don’t look at me like that, Jim,” said Della. “I sold my hair because I wanted to give you a present. It will grow again.”",
          "Jim took a small package from his coat and gave it to her. Inside were the beautiful combs that Della had wanted for months, with jewels on the edges, perfect for her long hair.",
          "Della held them close. Then she gave Jim the watch chain. Jim smiled. “Della,” he said softly, “I sold my watch to buy your combs.”",
          "They were foolish, perhaps. But of all the people who give presents, they were the wisest, because each of them gave the most precious thing they had, with love.",
        ],
      },
    ],
  },
  {
    id: "the-canterville-ghost",
    title: "The Canterville Ghost",
    author: "Oscar Wilde",
    year: 1887,
    level: "B1",
    blurb: "An American family buys an English house, and its ghost cannot frighten them.",
    cover: { from: "#334063", to: "#121729", ink: "#d9e4ff", motif: "ghost" },
    chapters: [
      {
        title: "The House with a Ghost",
        paragraphs: [
          "Mr Otis, an American diplomat, bought Canterville Chase, an old house in the English countryside. “There is a ghost,” Lord Canterville warned him. “It has lived here for three hundred years.”",
          "“There is no such thing as a ghost,” laughed Mr Otis. He moved in with his wife, their son Washington, their daughter Virginia and two noisy little twins.",
          "On the first evening they noticed a dark red stain on the floor of the library. “It never disappears,” said the old housekeeper, Mrs Umney. Washington cleaned it in a second with a modern stain remover.",
        ],
      },
      {
        title: "A Very Unhappy Ghost",
        paragraphs: [
          "That night, at one o’clock, Mr Otis heard the sound of heavy chains in the corridor. He opened the door and saw a terrible old man with burning red eyes.",
          "“My dear sir,” said Mr Otis politely, “please oil those chains. Here is a bottle of the best American oil.” Then he went back to bed.",
          "The ghost was furious. For three hundred years he had frightened lords, ladies and servants. Now nobody was afraid of him, and the twins threw pillows at him every night.",
        ],
      },
      {
        title: "Virginia",
        paragraphs: [
          "One afternoon Virginia found the ghost sitting sadly by a window. “I am so tired,” he said. “I have not slept for three hundred years. I want to rest in the quiet garden, but I cannot go alone.”",
          "“What can I do?” asked Virginia. “You can be kind to me, and you can wish me peace,” said the ghost. “That is all I need.”",
          "Virginia was brave and kind. She followed the ghost through the wall, and the family searched for her all night. At midnight she came back, holding a little box of beautiful jewels.",
          "“He is at peace now,” she said softly. In the garden, a dry old almond tree suddenly came into flower, and the ghost of Canterville Chase was never seen again.",
        ],
      },
    ],
  },
];

export const getBook = (id: string) => books.find((b) => b.id === id);

/** Words in a book, for the "x minutes to read" line. */
export function bookWords(b: Book) {
  return b.chapters.reduce((n, c) => n + c.paragraphs.join(" ").split(/\s+/).length, 0);
}
