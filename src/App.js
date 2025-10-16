import { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import Eraser from "../src/assests/images/eraser.png";

const ConsoleCraft = () => {
  const [array, setArray] = useState(null);
  const [isMouseDown, setIsMouseDown] = useState(false);

  const [height, setHeight] = useState(15);
  const [width, setWidth] = useState(25);

  const [selectedColor, setSelectedColor] = useState({
    code: "42",
    color: "#34c759",
  });

  useEffect(() => {
    const init = Array.from({ length: height }, () => Array(width).fill(null));
    setArray(init);
  }, [height, width]);

  useEffect(() => {
    const handleDown = () => setIsMouseDown(true);
    const handleUp = () => setIsMouseDown(false);
    document.addEventListener("mousedown", handleDown);
    document.addEventListener("mouseup", handleUp);
    return () => {
      document.removeEventListener("mousedown", handleDown);
      document.removeEventListener("mouseup", handleUp);
    };
  }, []);

  const onChangeToggle = (idxString) => {
    const [hIdx, idx] = idxString.split("-").map(Number);
    setArray((prev) => {
      if (!prev) return prev;
      const newArray = prev.map((row) => [...row]);
      const current = newArray[hIdx][idx];
      if (selectedColor.code === "eraser") {
        newArray[hIdx][idx] = false;
      } else {
        newArray[hIdx][idx] =
          current === selectedColor.code ? null : selectedColor.code;
      }

      return newArray;
    });
  };

  const generateCommandString = (array) => {
    return array
      ?.map((row) =>
        row.map((cell) => (cell ? `\\x1b[${cell}m  \\x1b[0m` : "  ")).join("")
      )
      .join("\\n");
  };

  const generateCommandCommands = (array) => {
    if (!array) return "";

    const lines = array
      .map((row) =>
        row.map((cell) => (cell ? `\\x1b[${cell}m  \\x1b[0m` : "  ")).join("")
      )
      .join("\\n");

    return `console.log('${lines}')`;
  };

  if (!array) return null;

  return (
    <Container>
      <Title>🟢 ConsoleCraft</Title>

      {/* === Toolbar === */}
      <Toolbar>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Label>Grid</Label>
          <Select
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          >
            {[10, 15, 20, 25, 30].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
          ×
          <Select
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
          >
            {[5, 10, 15, 20, 25].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
          <Label>Color</Label>
          <div>
            {[
              { code: "40", color: "#000000" },
              { code: "41", color: "#ff3b30" },
              { code: "42", color: "#34c759" },
              { code: "43", color: "#ffcc00" },
              { code: "44", color: "#007aff" },
              { code: "45", color: "#af52de" },
              { code: "46", color: "#5ac8fa" },
              { code: "47", color: "#ffffff" },
            ].map(({ code, color }) => (
              <ColorButton
                key={code}
                color={color}
                active={selectedColor.code === code}
                onClick={() => setSelectedColor({ code, color })}
              />
            ))}
          </div>
          <Label>Eraser</Label>
          <div
            onClick={() => setSelectedColor({ code: "eraser", color: "empty" })}
            style={{
              width: "1rem",
              aspectRatio: "1/1",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <img
              style={{ width: "100%", height: "100%" }}
              src={Eraser}
              alt="eraser"
            />
          </div>
        </div>

        <ButtonGroup>
          <Button
            onClick={() => {
              const command = generateCommandCommands(array);
              navigator.clipboard.writeText(command);
              alert("Copy Complete!");
            }}
          >
            Copy Command
          </Button>

          <Button
            onClick={() => {
              const command = generateCommandString(array);
              eval("console.log('" + command + "')"); // eval(command)
            }}
          >
            Preview Console.log
          </Button>
        </ButtonGroup>
      </Toolbar>

      {/* === Grid === */}
      <PixelGrid>
        {array.map((row, hIdx) => (
          <Row key={hIdx}>
            {row.map((cellColor, idx) => (
              <PixelBox
                key={idx}
                colorCode={cellColor}
                onMouseDown={() => onChangeToggle(`${hIdx}-${idx}`)}
                onMouseEnter={() =>
                  isMouseDown && onChangeToggle(`${hIdx}-${idx}`)
                }
              />
            ))}
          </Row>
        ))}
      </PixelGrid>

      <Preview>
        <label>ANSI-Escape Code</label>
        <div
          className="preview-container"
          style={{
            background: "#000",
            color: "#0f0",
            fontFamily: "monospace",
            fontSize: "12px",
            lineHeight: "12px",
            padding: "1rem",
            borderRadius: "8px",
            overflow: "auto",
            width: "84%",
            height: "400px",
          }}
        >
          <pre
            style={{
              background: "#000",
              color: "#0f0",
              fontFamily: "monospace",
              fontSize: "12px",
              padding: "1rem",
              borderRadius: "6px",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {generateCommandCommands(array)}
          </pre>
        </div>
      </Preview>
    </Container>
  );
};

const Preview = styled.div`
  border: 1px solid #555;
  width: 80%;
  height: 50%;
  padding: 0.4rem;

  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;

  gap: 1.3rem;

  .preview-container {
  }

  .command {
    width: 30rem;
    height: 40rem;
    white-space: pre;
    overflow: auto;
  }
`;

const ColorButton = styled.button`
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: ${({ active }) => (active ? "2px solid white" : "1px solid #555")};
  background: ${({ color }) => color};
  cursor: pointer;
`;

const Container = styled.div`
  background: #0f1115;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #e3e3e3;
  font-family: "Consolas", monospace;
  justify-content: center;

  gap: 1.6rem;
`;

const Title = styled.h1`
  margin-bottom: 1rem;
  font-size: 1.4rem;
  color: #73ffa8;
  letter-spacing: 0.1em;
  text-shadow: 0 0 6px #2aff9b;
`;

const Toolbar = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  padding: 1rem 1.5rem;
  border-radius: 10px;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  box-shadow: 0 0 10px rgba(0, 255, 170, 0.15);
`;

const Label = styled.span`
  font-size: 0.85rem;
  color: #9be8c9;
`;

const Select = styled.select`
  background: #101317;
  color: #73ffa8;
  border: 1px solid #2aff9b33;
  border-radius: 6px;
  padding: 0.2rem 0.4rem;
  font-family: "Consolas";
  outline: none;
  cursor: pointer;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.6rem;
`;

const Button = styled.button`
  background: linear-gradient(145deg, #47ff9a, #2ecb7b);
  border: none;
  color: #0f1115;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 0 8px #2aff9b;
  }
  &:active {
    transform: translateY(1px);
    box-shadow: none;
  }
`;

const PixelGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-shadow: 0 0 20px rgba(0, 255, 170, 0.1);
  padding: 1rem;
  border-radius: 8px;
  background: linear-gradient(145deg, #101317, #090b0d);
`;

const Row = styled.div`
  display: flex;
  gap: 2px;
`;

const glow = keyframes`
  0% { box-shadow: 0 0 2px #6affc5; }
  50% { box-shadow: 0 0 8px #6affc5; }
  100% { box-shadow: 0 0 2px #6affc5; }
`;

const PixelBox = styled.div`
  width: 20px;
  aspect-ratio: 1 / 1;
  border-radius: 4px;
  cursor: crosshair;
  background: ${({ colorCode }) => {
    switch (colorCode) {
      case "40":
        return "#000000";
      case "41":
        return "#ff3b30";
      case "42":
        return "#34c759";
      case "43":
        return "#ffcc00";
      case "44":
        return "#007aff";
      case "45":
        return "#af52de";
      case "46":
        return "#5ac8fa";
      case "47":
        return "#ffffff";
      default:
        return "rgba(255, 255, 255, 0.05)";
    }
  }};
  transition: all 0.1s ease-in-out;
  border: 1px solid rgba(115, 255, 168, 0.1);
  &:hover {
    filter: brightness(1.3);
    animation: ${glow} 1s ease-in-out infinite;
  }
  &:active {
    transform: scale(0.9);
  }
`;

export default ConsoleCraft;
