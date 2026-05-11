setSize(650, 650);
var NUM_CIRCLES = 4;
var FIGHTER_START_POS = 1;
var RADIUS = 15;
var selectedCircle = null;
var x, y, offx, offy;
var numpromoters;
var promoters = [];
var rollBut, dice1, dice2, dice1txt, dice2txt, rollTxt, endGameBut, endGameTxt, tradeBut, tradeTxt;
var promotersInfo = [];
var promoterMoneyDisplay = [];
var currentpromoter = 0;

var fighterCards = ["Andy Cruz", "Bam Rodriguez", "Claressa Shields", "Partners Deal - Prime Hydration", "Amanda Serrano", "Katie Taylor", "Salt Papi", "Streaming Deal - DAZN", "Logan Paul", "KSI", "Partners Deal - KICK Streaming", "Jaron Ennis", "Errol Spence", "Terence Crawford", "Shakur Stevenson", "Devin Haney", "Gervonta Davis", "Partners Deal - Stake Betting", "Rolando Romero", "Teofimo Lopez", "Streaming Deal - Netflix", "Ryan Garcia", "Tyson Fury", "Joseph Parker", "Anthony Joshua", "Partners Deal - Draft Kings Betting", "Usyk", "Canelo Alvarez"];
var fightersigningBonus = [160000, 180000, 200000, 200000, 200000, 220000, 240000, 260000, 250000, 280000, 300000, 200000, 320000, 340000, 360000, 380000, 400000, 420000, 200000, 440000, 460000, 450000, 480000, 500000, 525000, 550000, 200000, 600000, 800000];
var cornerAdvice = ["Perfect Gameplan – Collect $300000", "Media Mishap – Pay $100000", "Sponsor Deal – Collect $200000", "Low Camp Morale – Skip turn", "Caught taking PED's - Go to Medical Suspension", "Get Out of Suspension Free' card!"];
var fightNightFrenzy = ["Missed weight – Pay $200000", "Fight of the Night Bonus – Collect $500000", "Injury in training – Skip next turn", "Surprise KO Win – Move forward 3 spaces", "New Offer from Riyadh Season - Collect $500000"];
var fighterGroups  = [[1, 3], [6, 8, 9], [11, 13, 14], [16, 18, 19], [21, 23, 24], [26, 27, 29], [31, 32, 34], [37, 39]];

var fighterPromoters = new Array(fighterCards.length).fill(null);
var fighterDevelopment = new Array(fighterCards.length).fill(null); //my version of houses and hotels


function start(){
    drawBoard();
    drawDice();
    numpromoters = readInt("Please enter number of promoters (2-4): ");
    numpromoters = Math.max(2, Math.min(numpromoters, 4));
	drawpromoters(numpromoters);
	mouseDownMethod(circleSelect);
    mouseDragMethod(dragCircle);
	mouseUpMethod(circleReleased);
	mouseClickMethod(clickRoll);
	endGameButton();
	tradeButton();

}

function drawBoard(){
    var board = new WebImage("https://codehs.com/uploads/6e604ee0c5edb9404bd0da277aaf6c41");
    board.setSize(650, 650);
    add(board);
}

function drawpromoters(a) {
	for (var i = 0; i < a; i++) {
		var promoterToken = new Circle(RADIUS);
		var x = 605 + (i * 10);
		var y = 615;
		promoterToken.setPosition(x, y);
		promoterToken.setColor(Randomizer.nextColor());
		add(promoterToken);
		promoters.push(promoterToken);

		promotersInfo.push({
		    name: "Promoter " + (i + 1),
		    token: promoterToken,
		    money: 1500000,
		    position: 0,
		    fighterSigned: [],
		    suspensionCount: 0,
		    doublesCount: 0,
		    suspensionTurns: 0,
		    hasMedicalSuspensionCard: false,
		    out: false
		})
		
		var moneyDisp = new Text("Promoter " + (i + 1) + " Balance: $" + promotersInfo[i].money, "7pt Arial");
	    moneyDisp.setPosition(getWidth()/2 + 100, 100 + (i * 12));
	    moneyDisp.setColor(Color.white);
    	add(moneyDisp);
    	
    	promoterMoneyDisplay.push(moneyDisp);
	}
}
function circleSelect(e){
    var element = getElementAt(e.getX(), e.getY());
    if (element != null){
        selectedCircle = element;
        offx =  e.getX() - selectedCircle.getX();
        offy =  e.getY() - selectedCircle.getY();
    }
}
function dragCircle(e){
    if (selectedCircle != null){
        selectedCircle.setPosition(e.getX() - offx, e.getY() - offy);
    }
}
function circleReleased(e){
    selectedCircle = null;
}

function drawDice(){;
	dice1 = new Rectangle(45, 45);
	dice1.setPosition(95, 510);
	dice1.setColor(Color.white);
	add(dice1);
	
	dice2 = new Rectangle(45, 45);
	dice2.setPosition(145, 510);
	dice2.setColor(Color.white);
	add(dice2);
	
	rollBut = new Rectangle(60, 35);
	rollBut.setPosition(113, 468);
	rollBut.setColor(Color.black);
	add(rollBut);	
	
	rollTxt = new Text("ROLL", "15pt Arial");
	rollTxt.setPosition(118, 492);
	rollTxt.setColor(Color.white);
	add(rollTxt);

	
}

function rollDice(){
    remove(dice1txt);
    remove(dice2txt);
    
    if (promotersInfo[currentpromoter].out){
        currentpromoter = (currentpromoter + 1) % numpromoters;
        return;
    }
    
	var promoter = promotersInfo[currentpromoter];
	
    if (promoter.suspensionCount > 0){
        println(promoter.name + " is suspended (Medical Suspension).");
        
        if (promoter.hasMedicalSuspensionCard){
            var wantsToUseCard = readBoolean(promoter.name + ", use your 'Get Out of Jail Free' card?");
            if (wantsToUseCard){
                promoter.suspensionCount = 0;
                promoter.suspensionTurns = 0;
                promoter.hasMedicalSuspensionCard = false;
                println(promoter.name + " is no longer in medical suspension.");
            } else {
                suspensionDecision(promoter);
                return;
            }
        } else {
            suspensionDecision(promoter);
            return;
        }
        promoter.suspensionCount--;
        currentpromoter = (currentpromoter + 1) % numpromoters;
        return;
    }
    
    var d1 = Randomizer.nextInt(1, 6);
    var d2 = Randomizer.nextInt(1, 6);
    var totSpaces = d1 + d2;

    dice1txt = new Text(d1, "15pt Arial");
	dice1txt.setPosition(dice1.getX() + 15, dice1.getY() + 31);
	dice1txt.setColor(Color.black);
	add(dice1txt);
	
	dice2txt = new Text(d2, "15pt Arial");
	dice2txt.setPosition(dice2.getX() + 15, dice2.getY() + 31);
	dice2txt.setColor(Color.black);
	add(dice2txt);
	
	var oldPos = promoter.position;
	
	promoter.position = (promoter.position + totSpaces) % 40;
	
	if (oldPos > promoter.position){
	    println(promoter.name + " Passed Go, collect $200000");
	    promoter.money += 200000;
        updatePromoterBalance();

	}
	
	processSpaceLanded(promoter);
	
	if (d1 == d2){
	    promoter.doublesCount++;
	    println(promoter.name + " rolled doubles! (" + d1 + ", "+ d2 + ")");
	    
	    if (promoter.doublesCount >= 3){
	        println(promoter.name + " rolled doubles 3 times in a row! Go to medical suspension!");
	        promoter.position = 10;
	        promoter.suspensionCount = 2;
	        promoter.doublesCount = 0;
	    } else {
	        println(promoter.name + " gets another turn for rolling doubles!");
	        return;
	    }
	    
	} else{
	    promoter.doublesCount = 0;
	}
	currentpromoter = (currentpromoter + 1) % numpromoters;
    neatConsole();
    
    if (promoter.money <= 0){
        promoter.money = 0;
        updatePromoterBalance();

        bankrupt(currentpromoter);
        return;
    }
}

function clickRoll(e){
    var click = getElementAt(e.getX(), e.getY());
    if (click == rollBut || click == rollTxt){
        rollDice();
    } else if (click == endGameBut || click == endGameTxt){
        gameEnd();
    } else if (click == tradeBut || click == tradeTxt){
        tradeFighters();
    }
}

function processSpaceLanded(promoter){
    
    var pos = promoter.position;
    
    if(pos == 30){
        println(promoter.name + ", Go to Medical Suspension! Skip next 2 turns.");
        promoter.position = 10;
        promoter.suspensionCount = 2;
    }
    
    else if(pos == 7 || pos == 22 || pos == 36){
        var advice = cornerAdvice[Randomizer.nextInt(0, cornerAdvice.length - 1)];
        println("Corner Advice: " + advice);
        handleDrawCards(promoter, advice);
    }
    
    else if(pos == 2 || pos == 17 || pos == 33){
        var randomDrawFF = fightNightFrenzy[Randomizer.nextInt(0, fightNightFrenzy.length - 1)];
        println("Fight Night Frenzy: " + randomDrawFF);
        handleDrawCards(promoter, randomDrawFF);
    }
    
    
    else if(pos == 38){
        println(promoter.name + " landed on Camp Expense. Pay $200000.");
        promoter.money -= 250000;
        if (promoter.money <= 0){
            promoter.money = 0;
            updatePromoterBalance();
    
            bankrupt(currentpromoter);
            return;
        }
    }
    
    else if(pos == 4){
        println(promoter.name + " landed on Commision Fee. Pay $200000.");
        promoter.money -= 200000;
        if (promoter.money <= 0){
            promoter.money = 0;
            updatePromoterBalance();
    
            bankrupt(currentpromoter);
            return;
        }
    }
    
    else{
        
        var fighterIndex = getIndexPos(pos);
        
        if(fighterIndex != -1){
            var owner = fighterPromoters[fighterIndex];
            var fighterName = fighterCards[fighterIndex];
            var signingBonus = fightersigningBonus[fighterIndex];
            
            if (owner == null){
                var wantsToBuy = readBoolean(promoter.name + ", " + fighterName + " is a free agent, available for signing for $" + signingBonus + ". Do you want to sign them?(Yes or No)");
                if (wantsToBuy){
                    if (promoter.money >= signingBonus){
                        promoter.money -= signingBonus;
                        if (promoter.money <= 0){
                            promoter.money = 0;
                            updatePromoterBalance();
                    
                            bankrupt(currentpromoter);
                            return;
                        }
                        fighterPromoters[fighterIndex] = currentpromoter;
                        promoter.fighterSigned.push(fighterName);
                        println(fighterName + " is now signed with: " + promoter.name);
                        
                    } else {
                        println("You do not have enough money to sign " + fighterName);
                    }
                }
            } else if (owner != currentpromoter){
                var fighterPurse = Math.min(fightersigningBonus[fighterIndex] * 0.25);
                
                var developments = fighterDevelopment[fighterIndex];
                if (developments > 0){
                    if (developments < 5){
                        fighterPurse += developments * 50000;
                    } else if (developments >= 5) {
                        fighterPurse += 300000;
                    }
                }
                
                println(fighterName + " is signed by Promoter " + (owner + 1) + ". " + promoter.name + " Pay $" + fighterPurse + " as purse.");
                
                if (promoter.money >= fighterPurse){
                    promoter.money -= fighterPurse;
                    if (promoter.money <= 0){
                        promoter.money = 0;
                        updatePromoterBalance();
                
                        bankrupt(currentpromoter);
                        return;
                    }
                    promotersInfo[owner].money += fighterPurse;
                } else {
                    println(promoter.name + " can't afford the purse!");
                    promotersInfo[owner].money += promoter.money;
                    promoter.money = 0;
                }
                
                updatePromoterBalance();
        
                
            } else if (owner == currentpromoter){
                println(fighterName + " is already signed to you.");
                var wantToDevelop = readBoolean("Do you want to build on this fighter?");
                
                if (wantToDevelop){
                    developFighter(promoter);
                }
            } 
        }
    }
    
    if (promoter.money <= 0){
        promoter.money = 0;
        updatePromoterBalance();

        bankrupt(currentpromoter);
        return;
    }
}


function handleDrawCards(promoter, cardName){

    if(cardName.includes("Collect $300000")){
      promoter.money += 300000;//learned ".includes" from google 
      updatePromoterBalance();
    println(promoter.name + ": $" + promoter.money);
    } else if(cardName.includes("Collect $200000")){
        promoter.money += 200000;
        updatePromoterBalance();
    println(promoter.name + ": $" + promoter.money);
    } else if(cardName.includes("Collect $100000")){
        promoter.money += 100000;
        updatePromoterBalance();

    } else if(cardName.includes("Collect $500000")){
        promoter.money += 500000;
        updatePromoterBalance();

    } else if(cardName.includes("Pay $500000")){
        promoter.money -= 500000;
        if (promoter.money <= 0){
            promoter.money = 0;
            updatePromoterBalance();
    
            bankrupt(currentpromoter);
            return;
        }
    } else if(cardName.includes("Pay $200000")){
        promoter.money -= 200000;
        if (promoter.money <= 0){
            promoter.money = 0;
            updatePromoterBalance();
    
            bankrupt(currentpromoter);
            return;
        }
    } else if(cardName.includes("Move forward 3 spaces")){
        promoter.position = (promoter.position + 3);
        processSpaceLanded(promoter);
    } else if(cardName.includes("Go to Medical Suspension")){
        promoter.position = 30;
        promoter.suspensionCount += 2;
        println(promoter.name + " is now in medical suspension and has to skip their next 2 turns");
    } else if(cardName.includes("Skip turn") || cardName.includes("Skip next turn") ){
        promoter.suspensionCount += 2;
    } else if(cardName.includes("Get Out of Suspension Free' card!")){
        promoter.hasMedicalSuspensionCard = true;
        println(promoter.name + " got a get out of medical suspension free card")
    }
    updatePromoterBalance();
}

var fighterPositions = [1, 3, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 18, 19, 21, 23, 24, 25, 26, 27, 28, 29, 31, 32, 34, 35, 37, 39];

function getIndexPos(pos){
    return fighterPositions.indexOf(pos);
}

function updatePromoterBalance(){
    for (var i = 0; i < numpromoters; i++){
        promoterMoneyDisplay[i].setText("Promoter " + (i + 1) + " Balance: $" + promotersInfo[i].money);
    }
    
}


function neatConsole(){
    println("=================================");
}

function suspensionDecision(promoter){
    var wantsToBail = readBoolean(promoter.name + ", pay $50000 to exit suspension?");
    if (wantsToBail) {
        if (promoter.money >= 50000){
            promoter.money -= 50000;
            if (promoter.money <= 0){
                promoter.money = 0;
                updatePromoterBalance();
                        
                bankrupt(currentpromoter);
                return;
            }
            promoter.suspensionCount = 0;
            promoter.suspensionTurns = 0;
            updatePromoterBalance();
    
            println(promoter.name + " is no longer in jail.")
        } else {
            println("You do not have enough money to pay, try to roll doubles");
            doubleRollToGetOut(promoter);
            return;
        }
    } else {
        println("Try to roll doubles");
        doubleRollToGetOut(promoter);
        return;
    }
}

function doubleRollToGetOut(promoter){

    var d1 = Randomizer.nextInt(1, 6);
    var d2 = Randomizer.nextInt(1, 6);
    
    println(promoter.name + " rolled " + d1 + " and " + d2);
    
    remove(dice1txt);
    remove(dice2txt);
    
    dice1txt = new Text(d1, "15pt Arial");
    dice1txt.setPosition(dice1.getX() + 15, dice1.getY() + 31);
    dice1txt.setColor(Color.black);
    add(dice1txt);

    dice2txt = new Text(d2, "15pt Arial");
    dice2txt.setPosition(dice2.getX() + 15, dice2.getY() + 31);
    dice2txt.setColor(Color.black);
    add(dice2txt);
    
    if (d1 == d2){
        
        println(promoter.name + "is no longer in suspension.")
        promoter.suspensionCount = 0;
        promoter.suspensionTurns = 0;
        processSpaceLanded(promoter);
        
    } else {
        promoter.suspensionTurns++
        if (promoter.suspensionTurns >= 3 || promoter.money >= 50000){
            println(promoter.name + " failed to roll doubles several times. Bailing out of $50,000 ");
            promoter.money -= 50000;
            if (promoter.money <= 0){
                promoter.money = 0;
                updatePromoterBalance();
        
                bankrupt(currentpromoter);
                return;
            }
            promoter.suspensionCount = 0;
            promoter.suspensionTurns = 0;
        } else {
            println(promoter.name + " failed to roll doubles, remaining in suspension.")
        }
    
        currentpromoter = (currentpromoter + 1) % numpromoters;
    }
}

function endGameButton(){
    endGameBut = new Rectangle(110, 27);
    endGameBut.setPosition(450, 165);
    endGameBut.setColor(Color.red);
    add(endGameBut);
    
    endGameTxt = new Text("END GAME", "15pt Arial");
    endGameTxt.setPosition(454, 185);
    endGameTxt.setColor(Color.black);
    add(endGameTxt);
}

function developFighter(){
    var promoter = promotersInfo[currentpromoter];
    
    for (var i = 0; i < fighterGroups.length; i++){
        var group = fighterGroups[i];

        if (ownsFullGroup(currentpromoter, group)){
            var minTitles = equalDevelopment(group);

            for (var x = 0; x < group.length; x++) {
                var fighterIndex = group[x];
                var titles = fighterDevelopment[fighterIndex];
                var fighterName = fighterCards[fighterIndex];
                
                if(Titles == minTitles && titles < 5){
                    var developmentCost = 100000;
                    var wantstoDevelop = readBoolean(promoter.name + ", develop " + fighterName + " for $" + developmentCost + "?");
    
                    if (wantstoDevelop){
                        if (promoter.money >= developmentCost){
                            fighterDevelopment[fighterIndex]++
                            promoter.money -= developmentCost;
                            updatePromoterBalance();
                                        
                            if (promoter.money <= 0){
                                promoter.money = 0;
                                updatePromoterBalance();
                        
                                bankrupt(currentpromoter);
                                return;
                            }
                            if (fighterDevelopment[fighterIndex] < 5){
                                println(fighterName + " has " + fighterDevelopment[i] + " World Championship(s)");
                            } else {
                                println(fighterName + " is now an Undisputed World Champion!");
                            }
                        
                        } else {
                            println("You do not have enough balance to develop " + fighterName);
                        }
                    } else if(titles > minTitles) {
                        println("You need to build evenly across whole division");
                    }
                }
            }
        }
    }
}

function ownsFullGroup(promoter, group){
    for(var i = 0; i < group.length; i++){
        if(fighterPromoters[group[i]] != promoter){
            return false;
        }
    }
    return true;
}


function bankrupt(promoter){
    promotersInfo[promoter].out = true;
    
    var remainingpromoters = 0;
    for(var i = 0; i < promotersInfo.length; i++){
        if(promotersInfo[i].out == false){
            remainingpromoters++;
        }
    } if(remainingpromoters == 1){
        for (var i = 0; i < promotersInfo.length; i++){
            if(promotersInfo[i].out == false){
                println(promotersInfo[i].name + " is the winner!");
                return;
            }
        }
    }
}

function gameEnd(){
    println("Game Ending");
    removeAll();
    var msg = new Text("GAME OVER", "40pt Arial");
    msg.setPosition(160, 300);
    msg.setColor(Color.red);
    add(msg);
    
    var richest = promotersInfo[0];
    for (var i = 1; i < promotersInfo.length; i++){
        if(promotersInfo[i].money > richest.money){
            richest = promotersInfo[i];
        }
    }
    
    var winnerMsg = new Text(richest.name + " wins the game!", "36pt Arial");
    winnerMsg.setPosition(50, 500);
    winnerMsg.setColor(Color.red);
    add(winnerMsg);
}

function equalDevelopment(group){
    var min = 5;
    for (var i = 0; i < group.length; i++){
        var x = fighterDevelopment[group[i]] || 0;
        min = Math.min(min, x);
    }
    return min;
}

function tradeFighters(){
    var tradeFrm = promotersInfo[currentpromoter];
    
    var tradeTo = readInt("Please enter the number of the promoter you wish to trade fighters with: ");
    if (tradeTo == currentpromoter || tradeTo < 0 ||tradeTo >= promotersInfo.length || promotersInfo[tradeTo].out){
        println("This trade cannot be made.");
        return;
    }
    
    var to = promotersInfo[tradeTo];
    
    var giveFighterName = readLine("Enter the name of the fighter you wish to trade: ");
    var getFighterName = readLine("Enter the name of the fighter you wish to get: ");
    
    var indexGive = fighterCards.indexOf(giveFighterName);
    var indexGet = fighterCards.indexOf(getFighterName);
    
    if (fighterPromoters[indexGive] != currentpromoter || fighterPromoters[indexGet] != tradeTo){
        println("You do not own or cannot recieve those fighters.");
        return;
    }
    
    var confirmTrade = readBoolean(to.name + ", accept " + giveFighterName + " for " + getFighterName + "?");
    
    if (confirmTrade == false){
        println("The trade was declined.");
        return;
    } else {
        fighterPromoters[indexGive] = tradeTo;
        fighterPromoters[indexGet] = currentpromoter;
        
        tradeFrm.fighterSigned.splice(tradeFrm.fighterSigned.indexOf(giveFighterName), 1);
        to.fighterSigned.splice(to.fighterSigned.indexOf(getFighterName), 1);
        tradeFrm.fighterSigned.push(getFighterName);
        to.fighterSigned.push(giveFighterName);
        
        println("Trade has been made.")
    }
    
}

function tradeButton(){
    tradeBut = new Rectangle(60, 27)
    tradeBut.setPosition(200, 515);
    tradeBut.setColor(Color.blue);
    add(tradeBut);
    
    tradeTxt = new Text("Trade", "15pt Arial");
    tradeTxt.setPosition(204, 535);
    tradeTxt.setColor(Color.white);
    add(tradeTxt);
}