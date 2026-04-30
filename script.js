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
            img.scaleToWidth(500);
            canvas.setDimensions({ width: 500, height: img.getScaledHeight() });
            canvas.add(img);
            canvas.centerObject(img);
            img.setCoords();
            canvas.setActiveObject(img);
        });
    }
    reader.readAsDataURL(e.target.files[0]);
}

// ২. ইমেজ রোটেট করা (সেন্টার পজিশন ঠিক রেখে)
function rotateImage() {
    if (!imgObj) return;

    // ইমেজের সেন্টার পয়েন্ট ঠিক করা যেন সাইডে সরে না যায়
    imgObj.set({
        centeredRotation: true,
        centeredScaling: true
    });

    let currentAngle = imgObj.angle || 0;
    imgObj.set('angle', currentAngle + 90);

    // রোটেট হওয়ার পর ইমেজটিকে ক্যানভাসের মাঝখানে নিয়ে আসা
    imgObj.center();
    
    imgObj.setCoords();
    canvas.renderAll();
}

// ৩. জুম ইন/আউট
function zoom(multiplier) {
    let newZoom = canvas.getZoom() * multiplier;
    if (newZoom > 0.1 && newZoom < 5) {
        canvas.setZoom(newZoom);
    }
}

// ৪. ব্রাইটনেস ফিল্টার
function applyFilter() {
    if (!imgObj) return;
    var brightnessValue = parseFloat(document.getElementById('brightness').value);
    
    imgObj.filters = [new fabric.Image.filters.Brightness({
        brightness: brightnessValue
    })];
    
    imgObj.applyFilters();
    canvas.renderAll();
}

// ৫. ইমেজ রিসেট করা
function resetImage() {
    if (!imgObj) return;
    imgObj.set({
        angle: 0,
        scaleX: imgObj.scaleX,
        scaleY: imgObj.scaleY,
        filters: []
    });
    document.getElementById('brightness').value = 0;
    canvas.setZoom(1);
    imgObj.applyFilters();
    canvas.renderAll();
}

// ৬. ম্যাট্রিক্স প্রসেসিং (এটি এখন এডিটেড ইমেজ থেকে ডেটা নেবে)
function processMatrix() {
    if (!imgObj) {
        alert("Please upload an image first!");
        return;
    }

    var ctx = canvas.getContext('2d');
    var width = canvas.getWidth();
    var height = canvas.getHeight();
    var pixels = ctx.getImageData(0, 0, width, height).data;

    var rSum = 0, gSum = 0, bSum = 0, matrix = [];
    let stepX = width / 8;
    let stepY = height / 8;

    for (let y = 0; y < 8; y++) {
        let row = [];
        for (let x = 0; x < 8; x++) {
            let posX = Math.floor(x * stepX + stepX / 2);
            let posY = Math.floor(y * stepY + stepY / 2);
            let i = (posY * width + posX) * 4;
            
            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            let gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
            row.push(gray);
            rSum += r; gSum += g; bSum += b;
        }
        matrix.push(row);
    }

    lastData = { 
        r: Math.round(rSum / 64), 
        g: Math.round(gSum / 64), 
        b: Math.round(bSum / 64), 
        matrix: matrix 
    };
    renderUI();
}

// UI রেন্ডার ফাংশন (আগের মতোই থাকবে)
function renderUI() {
    let { r, g, b, matrix } = lastData;
    let val = "";
    if (currentMode === 'RGB') val = r + ", " + g + ", " + b;
    else if (currentMode === 'CMYK') {
        let k = 1 - Math.max(r / 255, g / 255, b / 255);
        let c = (1 - r / 255 - k) / (1 - k) || 0;
        let m = (1 - g / 255 - k) / (1 - k) || 0;
        let y = (1 - b / 255 - k) / (1 - k) || 0;
        val = Math.round(c * 100) + "%, " + Math.round(m * 100) + "%, " + Math.round(y * 100) + "%, " + Math.round(k * 100) + "%";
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
