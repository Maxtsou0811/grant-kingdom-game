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

