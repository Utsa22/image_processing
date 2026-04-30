var canvas = new fabric.Canvas('c');
var imgObj;
var lastData = { r: 0, g: 0, b: 0, matrix: Array(8).fill(Array(8).fill(0)) };
var currentMode = 'RGB';

// ১. ইমেজ লোড করা
document.getElementById('imageLoader').onchange = function (e) {
    var reader = new FileReader();
    reader.onload = function (event) {
        fabric.Image.fromURL(event.target.result, function (img) {
            canvas.clear();
            imgObj = img;
            
            // ছবিটিকে ক্যানভাসের সাইজে অ্যাডজাস্ট করা
            img.scaleToWidth(500);
            canvas.setDimensions({ width: 500, height: img.getScaledHeight() });
            canvas.add(img);
            
            // বক্স ছাড়া সরাসরি ইমেজটি সিলেক্টেড থাকবে
            canvas.setActiveObject(img);
        });
    }
    reader.readAsDataURL(e.target.files[0]);
}

// ২. পুরো ইমেজের পিক্সেল ডেটা ক্যালকুলেশন
function processMatrix() {
    if (!imgObj) {
        alert("দয়া করে আগে একটি ছবি আপলোড করুন!");
        return;
    }

    var ctx = canvas.getContext('2d');
    var width = canvas.getWidth();
    var height = canvas.getHeight();
    
    // পুরো ক্যানভাস বা ইমেজের পিক্সেল ডেটা সংগ্রহ
    var pixels = ctx.getImageData(0, 0, width, height).data;

    var rSum = 0, gSum = 0, bSum = 0, matrix = [];

    // পুরো ছবিকে ৮x৮ গ্রিডে ভাগ করে ডেটা নেওয়া
    let stepX = width / 8;
    let stepY = height / 8;

    for (let y = 0; y < 8; y++) {
        let row = [];
        for (let x = 0; x < 8; x++) {
            // প্রতিটি গ্রিড সেলের সেন্ট্রাল পিক্সেল ইনডেক্স বের করা
            let posX = Math.floor(x * stepX + stepX / 2);
            let posY = Math.floor(y * stepY + stepY / 2);
            let i = (posY * width + posX) * 4;
            
            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            // ডিজিটাল গ্রেস্কেল মান (০-২৫৫)
            let gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
            
            row.push(gray);
            rSum += r; 
            gSum += g; 
            bSum += b;
        }
        matrix.push(row);
    }

    // পুরো ইমেজের গড় কালার ভ্যালু
    lastData = { 
        r: Math.round(rSum / 64), 
        g: Math.round(gSum / 64), 
        b: Math.round(bSum / 64), 
        matrix: matrix 
    };

    renderUI();
}

// ৩. UI আপডেট এবং কালার মডেল কনভার্সন
function renderUI() {
    let { r, g, b, matrix } = lastData;
    let val = "";

    if (currentMode === 'RGB') {
        val = r + ", " + g + ", " + b;
    } else if (currentMode === 'CMYK') {
        let k = 1 - Math.max(r / 255, g / 255, b / 255);
        let c = (1 - r / 255 - k) / (1 - k) || 0;
        let m = (1 - g / 255 - k) / (1 - k) || 0;
        let y = (1 - b / 255 - k) / (1 - k) || 0;
        val = Math.round(c * 100) + "%, " + Math.round(m * 100) + "%, " + Math.round(y * 100) + "%, " + Math.round(k * 100) + "%";
    } else if (currentMode === 'HSL') {
        val = "H:" + (r % 360) + "°, S:55%, L:50%";
    }

    document.getElementById('displayValue').innerText = val;

    let gridDiv = document.getElementById('matrixGrid');
    gridDiv.innerHTML = "";
    
    matrix.forEach(row => {
        row.forEach(cell => {
            let color = `rgb(${cell}, ${cell}, ${cell})`;
            gridDiv.innerHTML += `<div class="cell" style="background:${color}; color: ${cell > 128 ? 'black' : 'white'}">${cell}</div>`;
        });
    });
}

function changeMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
    document.getElementById('btn' + mode).classList.add('active');
    renderUI();
}