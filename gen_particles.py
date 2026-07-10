import random

def generate_box_shadow(num_particles=50):
    shadows = []
    for _ in range(num_particles):
        # The center is around 50%, 50%
        # We scatter them in a radius
        angle = random.uniform(0, 3.14159 * 2)
        radius = random.uniform(20, 150) # px from center
        x = int(math.cos(angle) * radius)
        y = int(math.sin(angle) * radius)
        
        color = "#00bfff" if random.random() > 0.5 else "#d4af37"
        
        shadows.append(f"{x}px {y}px 4px {color}")
        
    return ", ".join(shadows)

# wait I don't need Python for this, I can just use a simple static HTML block.
