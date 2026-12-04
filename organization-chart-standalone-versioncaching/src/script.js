// ========================================
// CONFIGURATION SETTINGS
// ========================================
const ORG_CHART_SETTINGS = {
  layout: {
    levelHeight: 200,
    minNodeSpacing: 100,
    containerPadding: 50,
    independentRoleSpacing: 20,
    independentRoleOffset: 10,
    // New horizontal spacing settings for employees
    employeeHorizontalSpacing: {
      level0: 0, // Horizontal spacing for level-0 employees
      otherLevels: 300 // Default spacing for other levels
    }
  },
  card: {
    width: {
      mobile: 180,
      tablet: 200,
      desktop: 240
    },
    borderRadius: 12
  },

  responsive: {
    mobile: 450,
    tablet: 640
  },
  mobileLayout: {
    enabled: false,
    indentPerLevel: 5,
    cardMarginBottom: 16
  },
  connections: {
    curveIntensity: 0.3
  },
  photo: {
    size: 60,
    fallbackIcon: "user"
  }
};

// ========================================
// DATA STRUCTURE
// ========================================
const orgChart = {
  id: "mgr001",
  name: "Ahmad",
  email: "alice.johnson@company.com",
  position: "Manager",
  photo:
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face", // Example photo
  onLeave: false,
  children: [
    {
      id: "sup001",
      name: "Carol Williams",
      email: "carol.williams@company.com",
      position: "Design Lead",
      photo:
        "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face", // Example photo
      onLeave: false,
      children: [
        {
          id: "emp001",
          name: "David Brown",
          email: "david.brown@company.com",
          position: "Computer Programmer",
          // No photo - will use avatar
          onLeave: false
        },
        {
          id: "emp002",
          name: "Emily Davis",
          email: "emily.davis@company.com",
          position: "Employee",
          photo:
            "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face", // Example photo
          onLeave: true,
          children: [
            {
              id: "emp00011",
              name: "under Emily",
              email: "david.brown@company.com",
              position: "Employee",
              onLeave: false,
              photo:
                "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
              children: [
                {
                  id: "emp000111",
                  name: "under Emily Emily",
                  email: "david.brown@company.com",
                  position: "Employee",
                  onLeave: false
                }
              ]
            },
            {
              id: "emp00012",
              name: "under Emily",
              email: "david.brown@company.com",
              position: "Employee",
              onLeave: false
            }
          ]
        },
        {
          id: "emp003",
          name: "Soharab zia",
          email: "emily.davis@company.com",
          position: "Employee",
          photo:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face", // Example photo
          onLeave: false,
          children: [
            {
              id: "sup002",
              name: "under soharab",
              email: "carol.williams@company.com",
              position: "Employee",
              onLeave: false
            }
          ]
        },
        {
          id: "emp004",
          name: "EMP4 Davis",
          email: "emily.davis@company.com",
          position: "Employee",
          onLeave: true
        }
      ]
    }
  ]
};

const independentRoles = [
  {
    id: "sec001",
    name: "Bob Smith",
    email: "bob.smith@company.com",
    position: "Secretary",
    photo:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face", // Example photo
    onLeave: false,
    reportsTo: "mgr001"
  },
  {
    id: "sec002",
    name: "Soharab zia rehman",
    email: "bob.smith@company.com",
    position: "Secretary",
    // No photo - will use avatar
    onLeave: false,
    reportsTo: "sup001"
  }
];

// ========================================
// ORG CHART RENDERER CLASS
// ========================================
class OrgChartRenderer {
  constructor() {
    this.settings = ORG_CHART_SETTINGS;
    this.container = document.getElementById("orgChart"); // Cached
    this.svg = null; // Will be created and cached during render

    this.nodePositions = new Map();
    this.subtreeWidthCache = new Map(); // New cache
    this.levelHeight = this.settings.layout.levelHeight;
    this.nodeWidth = this.getResponsiveNodeWidth();
    this.minNodeSpacing = this.nodeWidth + 20;
    this.containerPadding = this.settings.layout.containerPadding;
    this.independentRoleSpacing = this.settings.layout.independentRoleSpacing;
    this.isMobile = window.innerWidth <= this.settings.responsive.mobile;
  }

  getResponsiveNodeWidth() {
    const screenWidth = window.innerWidth;

    if (!this._cachedWidth || this._cachedScreen !== screenWidth) {
      this._cachedScreen = screenWidth;
      if (screenWidth <= this.settings.responsive.mobile) {
        this._cachedWidth = this.settings.card.width.mobile;
      } else if (screenWidth <= this.settings.responsive.tablet) {
        this._cachedWidth = this.settings.card.width.tablet;
      } else {
        this._cachedWidth = this.settings.card.width.desktop;
      }
    }

    return this._cachedWidth;
  }

  // Helper function to get minimum spacing for a node based on level and position
  getNodeSpacing(node, level) {
    // Check if this is a level-0 employee
    if (
      level === 0 &&
      node.position &&
      node.position.toLowerCase() === "employee"
    ) {
      return this.settings.layout.employeeHorizontalSpacing.level0;
    }

    // For other employees at different levels, you could add more conditions here
    // For now, return the default spacing
    return this.settings.layout.employeeHorizontalSpacing.otherLevels;
  }

  // Helper function to create avatar HTML
  createAvatarHTML(user) {
    const avatarSize = this.settings.photo.size;

    if (user.photo) {
      return `
        <div class="avatar avatar-photo">
          <img 
            src="${user.photo}" 
            alt="${user.name}" 
            class="avatar-image"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            style="width: ${avatarSize}px; height: ${avatarSize}px; border-radius: 50%; object-fit: cover;"
          />
          <div class="avatar-fallback" style="display: none; width: ${avatarSize}px; height: ${avatarSize}px;">
            <i data-lucide="${this.settings.photo.fallbackIcon}" class="avatar-icon"></i>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="avatar">
          <i data-lucide="${this.settings.photo.fallbackIcon}" class="avatar-icon"></i>
        </div>
      `;
    }
  }

  // Helper function to get secretary roles for a specific user
  getSecretaryRoles(userId) {
    return independentRoles.filter(
      (role) =>
        role.reportsTo === userId && role.position.toLowerCase() === "secretary"
    );
  }

  createUserCard(user, level = 0) {
    const card = document.createElement("div");
    card.className = `org-card level-${level}`;

    if (independentRoles.some((role) => role.id === user.id)) {
      card.classList.add("independent");
    }

    const safePosition = user.position.toLowerCase().replace(/\s+/g, "-");
    const positionClass = `position-${safePosition}`;
    card.classList.add(positionClass);

    if (!this.isMobile || !this.settings.mobileLayout.enabled) {
      card.style.width = `${this.nodeWidth}px`;
    }

    card.id = `card-${user.id}`;

    const statusClass = user.onLeave ? "status-leave" : "status-active";

    // Get secretary roles for this user
    const secretaryRoles = this.getSecretaryRoles(user.id);

    // Create secretary HTML if there are any secretaries
    let secretaryHTML = "";
    if (secretaryRoles.length > 0) {
      secretaryHTML = '<div class="secretary-container">';
      secretaryRoles.forEach((secretary) => {
        const secretaryStatusClass = secretary.onLeave
          ? "status-leave"
          : "status-active";
        const secretaryAvatarHTML = this.createSecretaryAvatarHTML(secretary);

        secretaryHTML += `
          <div class="secretary-card" id="secretary-${secretary.id}">
            
            <div class="secretary-info">
            <div class="avatar avatar-photo">
              ${secretaryAvatarHTML}
            </div>
            <div>
              <div class="secretary-name-row">
              
                <span class="secretary-name ${secretaryStatusClass}">${secretary.name}</span>
                <div class="secretary-position">(${secretary.position})
                </div>
              </div>
              <div class="secretary-email">${secretary.email}</div></div>
            </div>
          </div>
        `;
      });
      secretaryHTML += "</div>";
    }

    const avatarHTML = this.createAvatarHTML(user);

    card.innerHTML = `
      <div class="card-content">
        <div class="avatar-container">
          ${avatarHTML}
        </div>
        <div class="card-info">
          <div class="name-row">
            <h3 class="name ${statusClass}">${user.name}</h3>
          </div>
          <p class="position">${user.position}</p>
          <p class="email">
            <a href="mailto:${user.email}">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail-icon lucide-mail"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></svg>
              ${user.email}
            </a>
          </p>
        </div>
      </div>
      ${secretaryHTML}
    `;

    return card;
  }

  // Helper function to create secretary avatar HTML
  createSecretaryAvatarHTML(secretary) {
    const secretaryAvatarSize = 24; // Smaller size for secretaries

    if (secretary.photo) {
      return `
        <div class="secretary-avatar secretary-avatar-photo">
          <img 
            src="${secretary.photo}" 
            alt="${secretary.name}" 
            class="secretary-avatar-image"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" 
            style="width: ${secretaryAvatarSize}px; height: ${secretaryAvatarSize}px; border-radius: 50%; object-fit: cover;"
          />
          <div class="secretary-avatar-fallback" style="display: none; width: ${secretaryAvatarSize}px; height: ${secretaryAvatarSize}px;">
            <i data-lucide="${this.settings.photo.fallbackIcon}" class="secretary-avatar-icon" style="width: 12px; height: 12px;"></i>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="secretary-avatar">
          <i data-lucide="${this.settings.photo.fallbackIcon}" class="secretary-avatar-icon" style="width: 12px; height: 12px;"></i>
        </div>
      `;
    }
  }

  calculateTreeLayout(node, level = 0) {
    const subtreeWidth = this.calculateSubtreeWidth(node, level);
    this.positionSubtree(node, 0, level, subtreeWidth);
    return subtreeWidth;
  }

  calculateSubtreeWidth(node, level = 0) {
    if (this.subtreeWidthCache.has(node.id)) {
      return this.subtreeWidthCache.get(node.id);
    }

    let width;
    if (!node.children || node.children.length === 0) {
      // Use custom spacing for this specific node type
      const nodeSpacing = this.getNodeSpacing(node, level);
      width = Math.max(nodeSpacing, this.minNodeSpacing);
    } else {
      width = node.children.reduce((sum, child, index) => {
        return sum + this.calculateSubtreeWidth(child, level + 1);
      }, 0);
    }

    this.subtreeWidthCache.set(node.id, Math.max(width, this.minNodeSpacing));
    return width;
  }

  positionSubtree(node, startX, level, subtreeWidth) {
    const nodeX = startX + subtreeWidth / 2 - this.nodeWidth / 2;
    const nodeY = level * this.levelHeight + this.containerPadding;

    this.nodePositions.set(node.id, { x: nodeX, y: nodeY, level });

    if (node.children && node.children.length > 0) {
      let childStartX = startX;
      for (const child of node.children) {
        const childSubtreeWidth = this.calculateSubtreeWidth(child, level + 1);
        this.positionSubtree(child, childStartX, level + 1, childSubtreeWidth);
        childStartX += childSubtreeWidth;
      }
    }
  }

  positionIndependentRoles() {
    const rolesByReporter = new Map();

    // Filter out secretary roles since they're now embedded in cards
    const nonSecretaryRoles = independentRoles.filter(
      (role) => role.position.toLowerCase() !== "secretary"
    );

    nonSecretaryRoles.forEach((role) => {
      if (!rolesByReporter.has(role.reportsTo)) {
        rolesByReporter.set(role.reportsTo, []);
      }
      rolesByReporter.get(role.reportsTo).push(role);
    });

    rolesByReporter.forEach((roles, reporterId) => {
      const reportsToPos = this.nodePositions.get(reporterId);
      if (!reportsToPos) return;

      roles.forEach((role, index) => {
        let x, y;

        if (reportsToPos.x >= this.nodeWidth + 60) {
          x =
            reportsToPos.x -
            this.nodeWidth -
            this.settings.layout.independentRoleOffset;
        } else {
          x =
            reportsToPos.x +
            this.nodeWidth +
            this.settings.layout.independentRoleOffset;
        }

        y = reportsToPos.y + index * this.independentRoleSpacing;

        const sameLevel = Array.from(this.nodePositions.values()).filter(
          (pos) => pos.level === reportsToPos.level && !pos.isIndependent
        );

        const minX = 20;
        const maxRightX =
          Math.max(...sameLevel.map((pos) => pos.x + this.nodeWidth)) +
          this.settings.layout.independentRoleOffset;

        if (x < minX) {
          x = Math.max(minX, maxRightX);
        }

        this.nodePositions.set(role.id, {
          x,
          y,
          level: reportsToPos.level,
          isIndependent: true,
          reportsTo: reporterId
        });
      });
    });
  }

  renderMobileThreaded() {
    const container = document.getElementById("orgChart");
    container.innerHTML = "";
    container.style.position = "relative";
    container.style.width = "100%";
    container.style.height = "auto";
    container.style.minHeight = "auto";

    const createThreadedCards = (node, level = 0, container) => {
      const card = this.createUserCard(node, level);
      container.appendChild(card);

      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => {
          createThreadedCards(child, level + 1, container);
        });
      }
    };

    // Add main hierarchy
    createThreadedCards(orgChart, 0, container);

    // Add non-secretary independent roles only
    const nonSecretaryRoles = independentRoles.filter(
      (role) => role.position.toLowerCase() !== "secretary"
    );

    nonSecretaryRoles.forEach((role) => {
      const card = this.createUserCard(role, 1);
      container.appendChild(card);
    });

    // Initialize Lucide icons
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  drawConnections() {
    const svg = document.getElementById("connectionsSvg");
    const container = document.getElementById("orgChart");

    if (!svg || !container) {
      console.error("SVG or container not found");
      return;
    }

    svg.innerHTML = "";

    let maxX = 0,
      maxY = 0,
      minX = Infinity;
    this.nodePositions.forEach((pos) => {
      maxX = Math.max(maxX, pos.x + this.nodeWidth);
      maxY = Math.max(maxY, pos.y + 100);
      minX = Math.min(minX, pos.x);
    });

    const totalWidth = maxX - Math.min(minX, 0) + this.containerPadding;
    const totalHeight = maxY + this.containerPadding;

    svg.setAttribute("width", totalWidth);
    svg.setAttribute("height", totalHeight);
    svg.setAttribute("viewBox", `0 0 ${totalWidth} ${totalHeight}`);
    svg.style.position = "absolute";
    svg.style.top = "0";
    svg.style.left = "20";
    svg.style.width = `${totalWidth}px`;
    svg.style.height = `${totalHeight}px`;
    svg.style.pointerEvents = "none";
    svg.style.zIndex = "1";

    const drawLine = (fromId, toId, isIndependent = false) => {
      const from = this.nodePositions.get(fromId);
      const to = this.nodePositions.get(toId);

      if (!from || !to) return;

      const fromX = from.x + this.nodeWidth / 2;
      const fromY = from.y + 86;
      const toX = to.x + this.nodeWidth / 2;
      const toY = to.y;

      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );

      const horizontalDistance = Math.abs(fromX - toX);
      const verticalDistance = toY - fromY;

      let pathData;
      if (isIndependent) {
        const yUp = fromY - 35;
        pathData = `M ${fromX} ${yUp} L ${toX} ${yUp}`;
      } else if (horizontalDistance > 20) {
        const controlOffset = Math.min(
          Math.abs(verticalDistance) * this.settings.connections.curveIntensity,
          30
        );
        const midY1 =
          fromY + (verticalDistance > 0 ? controlOffset : -controlOffset);
        const midY2 =
          toY - (verticalDistance > 0 ? controlOffset : -controlOffset);
        pathData = `M ${fromX} ${fromY} C ${fromX} ${midY1} ${toX} ${midY2} ${toX} ${toY}`;
      } else {
        pathData = `M ${fromX} ${fromY} L ${toX} ${toY}`;
      }

      line.setAttribute("d", pathData);
      line.setAttribute(
        "class",
        `connector-line ${isIndependent ? "independent" : ""}`
      );

      svg.appendChild(line);
    };

    const traverseAndConnect = (node) => {
      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => {
          drawLine(node.id, child.id);
          traverseAndConnect(child);
        });
      }
    };

    traverseAndConnect(orgChart);

    // Only draw connections for non-secretary independent roles
    const nonSecretaryRoles = independentRoles.filter(
      (role) => role.position.toLowerCase() !== "secretary"
    );

    nonSecretaryRoles.forEach((role) => {
      if (role.reportsTo && this.nodePositions.has(role.reportsTo)) {
        drawLine(role.reportsTo, role.id, true);
      }
    });
  }

  render() {
    // Use mobile threaded layout on mobile if enabled
    if (this.isMobile && this.settings.mobileLayout.enabled) {
      this.renderMobileThreaded();
      return;
    }

    // Desktop/tablet layout
    const container = document.getElementById("orgChart");
    container.innerHTML = "";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "connectionsSvg";
    container.appendChild(svg);

    const totalWidth = this.calculateTreeLayout(orgChart);
    const minContainerWidth = Math.max(
      totalWidth + this.containerPadding * 2,
      window.innerWidth - 100
    );

    const offsetX = Math.max(
      (minContainerWidth - totalWidth) / 2,
      this.containerPadding
    );
    this.nodePositions.forEach((position) => {
      position.x += offsetX;
    });

    this.positionIndependentRoles();

    let maxX = 0,
      maxY = 0,
      minX = Infinity;
    this.nodePositions.forEach((pos) => {
      maxX = Math.max(maxX, pos.x + this.nodeWidth);
      maxY = Math.max(maxY, pos.y + 100);
      minX = Math.min(minX, pos.x);
    });

    if (minX < 0) {
      const adjustment = Math.abs(minX) + this.containerPadding;
      this.nodePositions.forEach((position) => {
        position.x += adjustment;
      });
      maxX += adjustment;
    }

    const containerWidth = Math.max(
      maxX + this.containerPadding,
      window.innerWidth
    );
    const containerHeight = maxY + this.containerPadding;

    container.style.position = "relative";
    container.style.width = "100%";
    container.style.minWidth = `${containerWidth}px`;
    container.style.height = `${containerHeight}px`;
    container.style.minHeight = `${containerHeight}px`;

    const createCards = (node) => {
      const position = this.nodePositions.get(node.id);
      const card = this.createUserCard(node);

      card.style.left = `${position.x}px`;
      card.style.top = `${position.y}px`;

      container.appendChild(card);

      if (node.children) {
        node.children.forEach(createCards);
      }
    };

    createCards(orgChart);

    // Only render non-secretary independent roles as separate cards
    const nonSecretaryRoles = independentRoles.filter(
      (role) => role.position.toLowerCase() !== "secretary"
    );

    nonSecretaryRoles.forEach((role) => {
      const position = this.nodePositions.get(role.id);
      if (position) {
        const card = this.createUserCard(role);
        card.style.left = `${position.x}px`;
        card.style.top = `${position.y}px`;
        container.appendChild(card);
      }
    });

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }

    this.drawConnections();
  }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function updateLeaveStatus(userId, onLeave) {
  const updateInTree = (node) => {
    if (node.id === userId) {
      node.onLeave = onLeave;
      return true;
    }
    if (node.children) {
      return node.children.some(updateInTree);
    }
    return false;
  };

  if (!updateInTree(orgChart)) {
    const independentRole = independentRoles.find((role) => role.id === userId);
    if (independentRole) {
      independentRole.onLeave = onLeave;
    }
  }

  renderOrgChart();
}

function updateSettings(newSettings) {
  Object.assign(ORG_CHART_SETTINGS, newSettings);
  orgChartRenderer = null; // Reset so settings are reloaded
  renderOrgChart();
}

// Function to update employee horizontal spacing specifically
function updateEmployeeSpacing(level0Spacing, otherLevelsSpacing) {
  updateSettings({
    layout: {
      ...ORG_CHART_SETTINGS.layout,
      employeeHorizontalSpacing: {
        level0:
          level0Spacing ||
          ORG_CHART_SETTINGS.layout.employeeHorizontalSpacing.level0,
        otherLevels:
          otherLevelsSpacing ||
          ORG_CHART_SETTINGS.layout.employeeHorizontalSpacing.otherLevels
      }
    }
  });
}

function updateSettings(newSettings) {
  Object.assign(ORG_CHART_SETTINGS, newSettings);
  const renderer = new OrgChartRenderer();
  renderer.render();
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener("DOMContentLoaded", () => {
  const renderer = new OrgChartRenderer();
  renderer.render();

  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      const newRenderer = new OrgChartRenderer();
      newRenderer.render();
    }, 300);
  });
});
