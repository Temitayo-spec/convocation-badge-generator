class BadgeProfileGenerator {
  constructor() {
    this.canvas = document.getElementById("preview-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.userImg = null;
    this.userName = "";
    this.userDept = "";
    this.userDegree = "";

    // Logo Images
    this.logoTopRight = null;
    this.logoBottomLeft = null;
    this.logoBottomRight = null;

    // DOM elements
    this.photoUpload = document.getElementById("photo-upload");
    this.uploadArea = document.getElementById("upload-area");
    this.uploadProgress = document.getElementById("upload-progress");
    this.progressText = document.getElementById("progress-text");
    this.progressFill = document.getElementById("progress-fill");
    this.uploadSuccess = document.getElementById("upload-success");
    this.nameInput = document.getElementById("name-input");
    this.deptInput = document.getElementById("dept-input");
    this.degreeInput = document.getElementById("degree-input");
    this.generateBtn = document.getElementById("generate-btn");
    this.downloadBtn = document.getElementById("download-btn");
    this.statusMessage = document.getElementById("status-message");
    this.shareSection = document.getElementById("share-section");

    this.isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
    this.profileGenerated = false;
    this.isUploading = false;
    this.profileImageBlob = null;
    this.profileImageFile = null;

    // Colors
    this.colors = {
      badgeBg: "#3e2008",
      gold: "#f4c430",
      white: "#ffffff",
      green: "#28a745",
    };

    this.init();
  }

  init() {
    this.loadAssets();
    this.bindEvents();
    this.drawPlaceholder();
    this.updateFormState();
  }

  loadAssets() {
    // Load Top Right Logo
    const img1 = new Image();
    img1.onload = () => {
      this.logoTopRight = img1;
      this.drawProfile();
    };
    img1.src = "chg_23.png";

    // Load Bottom Left Logo
    const img2 = new Image();
    img2.onload = () => {
      this.logoBottomLeft = img2;
      this.drawProfile();
    };
    img2.src = "unilag.png";

    // Load Bottom Right Logo
    const img3 = new Image();
    img3.onload = () => {
      this.logoBottomRight = img3;
      this.drawProfile();
    };
    img3.src = "nsche.png";
  }

  bindEvents() {
    // File Upload
    this.photoUpload.addEventListener("change", (e) =>
      this.handleFileSelect(e)
    );
    this.uploadArea.addEventListener("click", (e) => {
      e.preventDefault();
      this.photoUpload.click();
    });
    this.uploadArea.addEventListener("dragover", (e) => {
      e.preventDefault();
      this.uploadArea.classList.add("dragover");
    });
    this.uploadArea.addEventListener("dragleave", () => {
      this.uploadArea.classList.remove("dragover");
    });
    this.uploadArea.addEventListener("drop", (e) => {
      e.preventDefault();
      this.uploadArea.classList.remove("dragover");
      if (e.dataTransfer.files.length > 0)
        this.loadUserImage(e.dataTransfer.files[0]);
    });

    // Inputs
    [this.nameInput, this.deptInput, this.degreeInput].forEach((input) => {
      input.addEventListener("input", () => {
        this.updateData();
        this.drawProfile();
        this.updateFormState();
      });
    });

    // Buttons
    this.generateBtn.addEventListener("click", () => this.generateProfile());
    this.downloadBtn.addEventListener("click", () => this.downloadProfile());
  }

  updateData() {
    this.userName = this.nameInput.value;
    this.userDept = this.deptInput.value;
    this.userDegree = this.degreeInput.value;
  }

  handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) this.loadUserImage(file);
    e.target.value = "";
  }

  loadUserImage(file) {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    this.isUploading = true;
    this.uploadArea.classList.add("uploading");
    this.uploadProgress.style.display = "block";

    const reader = new FileReader();
    reader.onload = (e) => {
      this.userImg = new Image();
      this.userImg.onload = () => {
        this.isUploading = false;
        this.uploadArea.classList.remove("uploading");
        this.uploadArea.classList.add("uploaded");
        this.uploadProgress.style.display = "none";
        this.showUploadSuccess();
        this.drawProfile();
        this.updateFormState();
      };
      this.userImg.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  showUploadSuccess() {
    this.uploadSuccess.style.display = "block";
    setTimeout(() => (this.uploadSuccess.style.display = "none"), 3000);
  }

  drawPlaceholder() {
    this.ctx.fillStyle = "#f8fafa";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = "#ccc";
    this.ctx.font = "24px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      "Preview Area",
      this.canvas.width / 2,
      this.canvas.height / 2
    );
  }

  drawProfile() {
    // 1. Clear Canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 2. Draw User Image (Aspect Fill)
    if (this.userImg) {
      this.drawAspectFill(this.userImg);
    } else {
      // Draw placeholder background
      this.ctx.fillStyle = "#eee";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 3. Draw Top Right Logo
    this.drawTopLogo();

    // 4. Draw Bottom Badge
    this.drawBottomBadge();
  }

  drawAspectFill(img) {
    const canvasAspect = this.canvas.width / this.canvas.height;
    const imgAspect = img.width / img.height;

    let drawWidth, drawHeight, x, y;

    if (imgAspect > canvasAspect) {
      // Image is wider than canvas
      drawHeight = this.canvas.height;
      drawWidth = drawHeight * imgAspect;
      y = 0;
      x = (this.canvas.width - drawWidth) / 2;
    } else {
      // Image is taller than canvas
      drawWidth = this.canvas.width;
      drawHeight = drawWidth / imgAspect;
      x = 0;
      y = (this.canvas.height - drawHeight) / 2;
    }

    this.ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  drawTopLogo() {
    const size = 100; // Increased size for the logo
    const padding = 30;
    const x = this.canvas.width - size - padding;
    const y = padding;

    this.ctx.save();

    if (this.logoTopRight) {
      // Draw Real Logo
      // Add a subtle drop shadow
      this.ctx.shadowColor = "rgba(0,0,0,0.3)";
      this.ctx.shadowBlur = 10;
      this.ctx.drawImage(this.logoTopRight, x, y, size, size);
    } else {
      // Draw Placeholder
      this.ctx.shadowColor = "rgba(0,0,0,0.3)";
      this.ctx.shadowBlur = 10;
      this.ctx.fillStyle = "rgba(255,255,255,0.9)";
      this.ctx.beginPath();
      this.ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = "#000";
      this.ctx.font = "bold 20px Arial";
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillText("GC 23", x + size / 2, y + size / 2);
    }

    this.ctx.restore();
  }

  drawBottomBadge() {
    const badgeHeight = 160;
    const badgeWidth = this.canvas.width * 0.9;
    const x = (this.canvas.width - badgeWidth) / 2;
    const bottomMargin = 40;
    const y = this.canvas.height - badgeHeight - bottomMargin;
    const radius = 40;

    // Draw Badge Background
    this.ctx.save();
    this.ctx.fillStyle = this.colors.badgeBg;
    this.ctx.shadowColor = "rgba(0,0,0,0.5)";
    this.ctx.shadowBlur = 20;
    this.ctx.shadowOffsetY = 5;

    this.roundRect(x, y, badgeWidth, badgeHeight, radius);
    this.ctx.fill();
    this.ctx.restore();

    // Logo configuration
    const logoSize = 100;
    const logoY = y + (badgeHeight - logoSize) / 2;

    // Draw Left Logo (Unilag)
    if (this.logoBottomLeft) {
      this.ctx.drawImage(
        this.logoBottomLeft,
        x + 30,
        logoY,
        logoSize + 20,
        logoSize
      );
    } else {
      this.drawBadgeLogo(x + 30, logoY, logoSize, "UNILAG", "#fff", "#2d9a8c");
    }

    // Draw Right Logo (NSCHE)
    if (this.logoBottomRight) {
      this.ctx.drawImage(
        this.logoBottomRight,
        x + badgeWidth - logoSize - 30,
        logoY,
        logoSize,
        logoSize
      );
    } else {
      this.drawBadgeLogo(
        x + badgeWidth - logoSize - 30,
        logoY,
        logoSize,
        "NSCHE",
        "#fff",
        "#28a745"
      );
    }

    // Draw Text Content
    const textCenterX = this.canvas.width / 2;
    const textStartY = y + 50;

    this.ctx.textAlign = "center";

    // 1. Name (Gold)
    this.ctx.fillStyle = this.colors.gold;
    this.ctx.font = "bold 36px Oswald";
    const maxTextWidth = badgeWidth - logoSize * 2 - 80;
    this.drawConstrainedText(
      (this.userName || "YOUR NAME").toUpperCase(),
      textCenterX,
      textStartY,
      maxTextWidth,
      36
    );

    // 2. Department (White)
    this.ctx.fillStyle = this.colors.white;
    this.ctx.font = "18px Poppins";
    this.drawConstrainedText(
      (this.userDept || "DEPARTMENT & CLASS").toUpperCase(),
      textCenterX,
      textStartY + 40,
      maxTextWidth,
      18
    );

    // 3. Degree (Gold)
    this.ctx.fillStyle = this.colors.gold;
    this.ctx.font = "italic 20px Open Sans";
    this.drawConstrainedText(
      this.userDegree || "Degree / Position",
      textCenterX,
      textStartY + 75,
      maxTextWidth,
      20
    );
  }

  drawBadgeLogo(x, y, size, text, bgColor, textColor) {
    this.ctx.save();
    this.ctx.fillStyle = bgColor;
    this.ctx.beginPath();
    this.ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = textColor;
    this.ctx.font = "bold 14px Arial";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(text, x + size / 2, y + size / 2);
    this.ctx.restore();
  }

  roundRect(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }

  drawConstrainedText(text, x, y, maxWidth, initialFontSize) {
    let currentFontSize = initialFontSize;
    this.ctx.font = this.ctx.font.replace(/\d+px/, `${currentFontSize}px`);

    while (
      this.ctx.measureText(text).width > maxWidth &&
      currentFontSize > 10
    ) {
      currentFontSize--;
      this.ctx.font = this.ctx.font.replace(/\d+px/, `${currentFontSize}px`);
    }
    this.ctx.fillText(text, x, y);
  }

  updateFormState() {
    const hasImage = this.userImg !== null;
    const hasName = this.userName.trim().length > 0;

    this.generateBtn.disabled = !(hasImage && hasName);

    if (this.profileGenerated) {
      this.shareSection.style.display = "block";
      this.generateBtn.style.display = "none";
    } else {
      this.shareSection.style.display = "none";
      this.generateBtn.style.display = "block";
    }
  }

  generateProfile() {
    this.profileGenerated = true;
    this.drawProfile();
    this.updateFormState();

    this.canvas.toBlob((blob) => {
      this.profileImageBlob = blob;
      this.profileImageFile = new File([blob], "gepa_profile.png", {
        type: "image/png",
      });
    });
  }

  downloadProfile() {
    if (!this.profileImageBlob) return;
    const url = URL.createObjectURL(this.profileImageBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CHG23_${this.userName.replace(/\s+/g, "_")}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new BadgeProfileGenerator();
});
