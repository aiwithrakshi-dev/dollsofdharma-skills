import sys
D='/home/claude/work/challenge/data/'
def patch(fn, inserts, renames):
    lines=open(D+fn,encoding='utf-8').read().split('\n')
    titles=[l.split('|')[0] for l in lines]
    for old,new in renames.items():
        assert titles.count(old)==1,(fn,old,titles.count(old))
        i=titles.index(old); p=lines[i].split('|'); p[0]=new; lines[i]='|'.join(p); titles[i]=new
    for anchor,new in inserts:
        assert titles.count(anchor)==1,(fn,anchor,titles.count(anchor))
        i=titles.index(anchor)
        for k,n in enumerate(new):
            assert n.split('|')[0] not in titles,(fn,n)
            lines.insert(i+1+k,n); titles.insert(i+1+k,n.split('|')[0])
    open(D+fn,'w',encoding='utf-8').write('\n'.join(lines))
A='Adi Parva|95'; S='Sabha Parva|95'; V='Vana Parva|95'; U='Udyoga Parva|95'; DR='Drona Parva|95'
mb=[
("King Parikshit and the dead snake",["The doctor who was paid to turn back|"+A]),
("Parashara, the fog on the river, and the birth of Vyasa",[
 "Every hero was a god or a demon reborn|"+A,
 "Duhshala, the only sister of a hundred brothers|"+A,
 "The boy who thought flour water was milk|"+A,
 "Parashurama had already given everything away|"+A,
 "Kanika's advice to a jealous king|Adi Parva|80|In the popular text; the critical edition moves it to an appendix.",
 "What happened to Ekalavya afterwards|Sabha, Udyoga and Drona Parvas|85|Brief mentions only.",
 "A night duel on the Ganga|"+A,
 "Krishna meets the Pandavas in a potter's house|"+A,
 "Draupadi's brother hides and listens|"+A]),
("Maya builds the hall of illusions",["Narada's questions to a new king|"+S,"A message from a dead father|"+S]),
("Jarasandha, the king born in two halves",["Eighty-six kings in a mountain prison|"+S]),
("Four brothers conquer the four directions",["The city that fire protected|"+S]),
("Vidura's warning before the dice",["Why Yudhishthira could not say no|"+S]),
("Draupadi's question that no elder could answer",["The cruellest words Karna ever spoke|"+S]),
("Draupadi and Yudhishthira argue about forgiveness",[
 "Is God a puppeteer? Draupadi's doubt|"+V,
 "Thirteen months are thirteen years: Bhima's argument|"+V,
 "Vyasa's secret gift|"+V]),
("Arjuna leaves for the Himalayas",["An old ascetic tests Arjuna|"+V]),
("Damayanti's second wedding that was a trap",["The exile who finally learned dice|"+V]),
("Yavakrita and the shortcut to knowledge",["Ghatotkacha carries his family over the mountains|"+V]),
("A demon disguised as a brahmin carries off three Pandavas",["Bhima kills Kubera's friend, and Kubera thanks him|"+V]),
("Markandeya and the child on the banyan leaf",["The king who married a frog|"+V]),
("Duryodhana gives up, and the demons change his mind",["Karna's vow: no washed feet until Arjuna is dead|"+V]),
("Why Yudhishthira chose Nakula",["Dharma's boon: no one will recognise you|"+V]),
("Choosing the disguises for the thirteenth year",["Yudhishthira's hymn to Durga|Virata Parva (some manuscripts)|70|Left out of the critical edition."]),
("Sanatsujata: there is no death",["Draupadi shows Krishna her hair|"+U,"Krishna eats at Vidura's house|"+U]),
("Not even the land under a needle's point",["Gandhari scolds her son in open court|"+U]),
("Karna's answer",["Karna already knew how it would end|"+U]),
("You will always have five sons",["Building a city for a war|"+U]),
("Why Bhishma would not fight Shikhandi",["The yaksha who lent his body|"+U]),
("Sanjaya is given sight of the whole war",["Arjuna's hymn to Durga before the battle|Bhishma Parva (some manuscripts)|70|Left out of the critical edition."]),
("The mind that does not shake",["The ladder of ruin: how desire destroys|Bhishma Parva (Gita 2)|95","Better your own duty done badly|Bhishma Parva (Gita 3)|95"]),
("The mind is restless: how to train it",["What happens to the seeker who fails?|Bhishma Parva (Gita 6)|95","At the hour of death|Bhishma Parva (Gita 8)|95","A leaf, a flower, a fruit, water|Bhishma Parva (Gita 9)|95"]),
("Three forces that pull every person",["The upside-down tree|Bhishma Parva (Gita 15)|95","Three kinds of food, giving and effort|Bhishma Parva (Gita 17)|95"]),
("Day one: the first princes fall",["Ten thousand a day: Bhishma's promise|Bhishma Parva|95"]),
("Did Abhimanyu learn it in the womb?",["Abhimanyu kills Duryodhana's son|"+DR]),
("Six against one: the death of Abhimanyu",["Arjuna comes back to a silent camp|"+DR]),
("A lake made by arrows in the middle of a battle",["The armour tied with a mantra|"+DR]),
("Satyaki's ride through the enemy",["Bhima throws his teacher's chariot|"+DR]),
("Drona is killed with his weapons laid down",["The winners nearly kill each other|"+DR]),
("Three thousand years alone: Krishna's curse",["The man in the well|Stri Parva|95"]),
("Gandhari curses Krishna",["How many died? Yudhishthira's count|Stri Parva|95"]),
("Yudhishthira wants to give up the throne",["Sixteen great kings who also died|Shanti Parva|95"]),
("Three fish and one net",["The camel with the long neck|Shanti Parva|95","The dog who became a tiger|Shanti Parva|95"]),
("The crane who trusted an ungrateful man",["Indra steals a demon's character|Shanti Parva|95"]),
("The parrot that would not leave a dead tree",[
 "The worm crossing the road|Anushasana Parva|95",
 "Who stole the lotus stalks?|Anushasana Parva|95",
 "The invention of the umbrella and sandals|Anushasana Parva|95",
 "Why Lakshmi lives in cow dung|Anushasana Parva|95"]),
]
patch('topics_mb.txt',mb,{"Duryodhana decides to starve himself to death":"Duryodhana gives up, and the demons change his mind"})
patch('topics_rm.txt',[],{"Fourteen years, or the fire: Bharata's vow":"Not one day more: Bharata's vow",
  "Sharabhanga waits for Rama, then enters the fire":"Sharabhanga waits for Rama"})
patch('topics_hs.txt',[("Agni runs away from his work",["Manu's daughter, made from an offering|Shatapatha Brahmana 1.8.1|90"])],{})
print('patched')
