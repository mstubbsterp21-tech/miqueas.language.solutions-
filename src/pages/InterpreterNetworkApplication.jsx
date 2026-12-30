import InterpreterNetworkForm from "../components/InterpreterNetworkFormOptional";

export default function InterpreterNetworkApplication({ palette }) {
  return (
    <div className="mls-network-background">
      <div className="mls-network-background-media" aria-hidden="true">
        <img
          src="/interpreter-network-background.webp"
          alt=""
          width={621}
          height={412}
          draggable={false}
        />
      </div>
      <div className="mls-network-background-content">
        <InterpreterNetworkForm palette={palette} />
      </div>
    </div>
  );
}
