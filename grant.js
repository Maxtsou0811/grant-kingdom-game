function drawNameHouse(x,y,roofColor,houseName)//blueprint of house
{
    const baseSize=120;//height and length of house
    ctx.fillStyle="#E0E0E0";//gray wall
    ctx.fillRect(x, y, baseSize, baseSize);

    //roof
    ctx.beginPath();
    ctx.moveTo(x-20,y);
    ctx.lineTo(x + baseSize / 2, y - 80);
    ctx.lineTo(x + baseSize + 20, y);
    ctx.closePath();
    ctx.fillStyle = roofColor;
    ctx.fill();
    ctx.strokeStyle = "black";
    ctx.stroke();


    //door
    ctx.fillStyle="#795548";
    ctx.fillRect(x + baseSize / 2 - 20, y + baseSize - 50, 40, 50);

    //name of house
    ctx.fillStyle = "white";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(houseName, x + baseSize / 2, y - 100);
    ctx.textAlign = "start";

}

function saveGame()
{
    const gameData=
    {
        name: player.name,
        type: player.type,
        lv: player.lv,
        gold: player.gold,
        hp: player.hp,
        maxHp: player.maxHp,
        inventory: player.inventory,
        color: player.color
    }
    localStorage.setItem("GrantKingdom_Save",JSON.stringify(gameData));
    console.log("儲存完成");

    // 方案 B：在畫面上畫出文字（最專業，推薦！）
    showSaveTip = true;
    setTimeout(() => { showSaveTip = false; }, 2000); // 2秒後消失

}

function loadGame()
{
    const saveData=localStorage.getItem("GrantKingdom_Save");
    if(saveData)
    {
        const data=JSON.parse(saveData);
        Object.assign(player,data);

        document.getElementById("start-menu").style.display = "none";
        blockmove = false;
        Storytelling = false; // 跳過開場故事
        alert(`歡迎回來，${player.name}！已載入冒險進度。`);
    }
    else
    {
        console.log("沒有存擋");
    }
}
loadGame();
gameLoop();